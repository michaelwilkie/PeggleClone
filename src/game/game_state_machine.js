/////////////////////////////////////////////
// game_state_machine.js                   //
// Contains the state machine for the game //
/////////////////////////////////////////////
"use strict";

const GAME_FUNC__STATE__INITIAL     = 0; // [Number] Initialization state
const GAME_FUNC__STATE__MENU        = 1; // [Number] The user is in a menu
const GAME_FUNC__STATE__LOAD__LEVEL = 2; // [Number] The game is loading a level
const GAME_FUNC__STATE__PLAY        = 3; // [Number] The user is about to fire a shot
const GAME_FUNC__STATE__END_GAME    = 4; // [Number] End screen

// Substates of GAME_FUNC__STATE__PLAY
const GAME_FUNC__SUBSTATE__PLAY__PLAYER_READY_TO_FIRE = 0; // [Number] The user is about to fire a shot
const GAME_FUNC__SUBSTATE__PLAY__PLAYER_FIRED_BALL    = 1; // [Number] The user is waiting for the ball to return
const GAME_FUNC__SUBSTATE__PLAY__REMOVE_PEGS          = 2; // [Number] The hit pegs are being removed from the board
const GAME_FUNC__SUBSTATE__PLAY__RETRIEVE_BALL        = 3; // [Number] Waiting for the ball to be back in the player's possession
const GAME_FUNC__SUBSTATE__PLAY__CHECK_FINISHED       = 4; // [Number] Determining if the game is done

// Tasks of GAME_FUNC__STATE__PLAY__REMOVE_PEGS
const GAME_FUNC__SUBSTATE__PLAY__REMOVE_PEGS__BUILD_PEG_LIST  = 0; // [Number] Sets the timer for removing each peg
const GAME_FUNC__SUBSTATE__PLAY__REMOVE_PEGS__DELETE_PHASE    = 1; // [Number] Removes pegs one by one

const GAME_FUNC__STATE__MACHINE__REMOVE_PEG__TIME             = 0.1; // [Number] Time in seconds (0.01) each peg is removed

// Global variables
var remove_pegs_list        = []; // [Array] List of pegs to remove
var remove_pegs_timer_start = 0 ; // [Number] Keeps track if the remove peg timer has started
var retrieve_pegs_timestamp = 0 ; // [Number] Keeps track of the future time that will determine if the timer has expired

//////////////////////////////
// game_StateMachine        //
// Function:                //
//     Game's state machine //
// Return value:            //
//     None                 //
//////////////////////////////
function game_state_machine__run()
{
    switch (game_core.state)
    {
        case GAME_FUNC__STATE__INITIAL    : { game_state_machine__initial()  ; break; } // End of case GAME_FUNC__STATE__INITIAL
        case GAME_FUNC__STATE__MENU       : { game_state_machine__menu()     ; break; } // End of case GAME_FUNC__STATE__MENU
        case GAME_FUNC__STATE__LOAD__LEVEL: { game_state_machine__loadLevel(); break; } // End of case GAME_FUNC__STATE__LOAD__LEVEL
        case GAME_FUNC__STATE__PLAY       : { game_state_machine__play()     ; break; } // End of case GAME_FUNC__STATE__PLAY
        case GAME_FUNC__STATE__END_GAME   : {                                  break; } // End of case GAME_FUNC__STATE__PLAY__END_GAME
        default: { /* Code should never reach this point */ break; }
    } // End of switch (game_core.state)

} // End of game_StateMachine()

//////////////////////////////////////////////////////////////////////
// game_state_machine__initial                                      //
// Function:                                                        //
//     Runs the initial state, makes sure all the assets are loaded //
// Return value:                                                    //
//     None                                                         //
//////////////////////////////////////////////////////////////////////
function game_state_machine__initial()
{
    // Load sounds and images
    if (image_all_loaded && sound_all_loaded)
    {
        // All the assets have loaded, proceed to next state
        game_core.state = GAME_FUNC__STATE__MENU;
    }
} // End of game_state_machine__initial()

///////////////////////////////////////////
// game_state_machine__menu__entry       //
// Function:                             //
//     Entry state function for the menu //
// Return value:                         //
//     None                              //
///////////////////////////////////////////
function game_state_machine__menu__entry()
{
    game_core.state = GAME_FUNC__STATE__MENU;
}

////////////////////////////////
// game_state_machine__menu   //
// Function:                  //
//     Runs the menu function //
//     Displays the UI        //
// Return value:              //
//     None                   //
////////////////////////////////
function game_state_machine__menu()
{
    ui();

    if (ui_main_menu.levelButtonIsPressed())
    {
        game_core.state = GAME_FUNC__STATE__LOAD__LEVEL;
    }
} // End of game_state_machine__menu()

//////////////////////////////////////////////////////////////////
// game_state_machine__loadLevel                                //
// Function:                                                    //
//     Runs the load level state                                //
//     Loads a json file and then transitions to the play state //
// Return value:                                                //
//     None                                                     //
//////////////////////////////////////////////////////////////////
function game_state_machine__loadLevel()
{
    // Determine if the level loading process has started
    if (!game_level.hasStartedLoading())
    {
        // Load the selected level
        game_loadLevelFile(ui_main_menu.getSelectedLevelPath());
    }

    // Determine if the level loading process has finished
    if (game_level.hasFinishedLoading())
    {
        // Level is ready to play, move onto the play state
        game_core.state    = GAME_FUNC__STATE__PLAY;
        game_core.substate = GAME_FUNC__SUBSTATE__PLAY__PLAYER_READY_TO_FIRE;

        // Reset the level loading flags for the next time a level needs to load
        game_level.resetLevelLoadFlags();

        // Release the UI buttons
        ui_main_menu.releaseLevelButton();
    }
} // End of game_state_machine__loadLevel()

///////////////////////////////////////////////////////////////
// game_state_machine__play                                  //
// Function:                                                 //
//     Runs the play state                                   //
//     Substate changes based on player and game interaction //
// Return value:                                             //
//     None                                                  //
///////////////////////////////////////////////////////////////
function game_state_machine__play()
{
    switch (game_core.substate)
    {
        case GAME_FUNC__SUBSTATE__PLAY__PLAYER_READY_TO_FIRE: { game_state_machine__play__readyToFire()    ; break;}
        case GAME_FUNC__SUBSTATE__PLAY__PLAYER_FIRED_BALL   : { game_state_machine__play__playerFiredBall(); break;}
        case GAME_FUNC__SUBSTATE__PLAY__REMOVE_PEGS         : { game_state_machine__play__removePegs()     ; break;}
        case GAME_FUNC__SUBSTATE__PLAY__RETRIEVE_BALL       : { game_state_machine__play__retrieveBall()   ; break;}
        case GAME_FUNC__SUBSTATE__PLAY__CHECK_FINISHED      : { game_state_machine__play__checkFinished()  ; break;}
    } // End of switch (game_core.substate)

    if (sound_all_loaded)
    {
        if (game_level.background_music_playing != true)
        {
            // Play the level background music
            game_level.playMusic();
        }
    }

    // Move the bucket
    game_bucket.update();

    // Handle keyboard input
    game_HandleKeyboard();

    // Draw the panels
    ui_game_stats.draw();

} // End of game_state_machine__play()

////////////////////////////////////////////////////
// game_state_machine__play__readyToFire__entry   //
// Function:                                      //
//     Entry function for the ready to fire state //
// Return value:                                  //
//     None                                       //
////////////////////////////////////////////////////
function game_state_machine__play__readyToFire__entry()
{
    game_core.substate = GAME_FUNC__SUBSTATE__PLAY__PLAYER_READY_TO_FIRE;
}

///////////////////////////////////////////////
// game_state_machine__play__readyToFire     //
// Function:                                 //
//     Runs the ready to fire state          //
//     Waits for the play to fire the cannon //
// Return value:                             //
//     None                                  //
///////////////////////////////////////////////
function game_state_machine__play__readyToFire()
{
    if (game_player_cannon.cannonFired())
    {
        // The player has fired the cannon

        // Hide the decorative cannon ball
        game_player_cannon.hideBall();

        // Transition to the 'fired ball' substate
        game_state_machine__play__playerFiredBall__entry();
    }
    else
    {
        // Update the player cannon if we haven't shot yet
        game_player_cannon.update();
    }

} // End of game_state_machine__play__readyToFire()

///////////////////////////////////////////////////////
// game_state_machine__play__playerFiredBall__entry  //
// Function:                                         //
//     Entry function ot the player fired ball state //
// Return value:                                     //
//     None                                          //
///////////////////////////////////////////////////////
function game_state_machine__play__playerFiredBall__entry()
{
    game_core.substate = GAME_FUNC__SUBSTATE__PLAY__PLAYER_FIRED_BALL;
}

/////////////////////////////////////////////////////
// game_state_machine__play__playerFiredBall       //
// Function:                                       //
//     Runs the fired ball state                   //
//     Waits for the ball(s) to fall out of bounds //
// Return value:                                   //
//     None                                        //
/////////////////////////////////////////////////////
function game_state_machine__play__playerFiredBall()
{
    // Make sure all the balls remain in-bounds or get removed
    game_level.cannonballsAreInBounds();

    // Determine if there are no more balls left on screen
    if (0 == game_level.numberOfBallsInPlay())
    {
        // The cannon balls are all gone

        // Transition to the 'check finished' substate
        game_state_machine__play__checkFinished__entry();
    }
} // End of game_state_machine__play__playerFiredBall()

/////////////////////////////////////////////////
// game_state_machine__play__removePegs__entry //
// Function:                                   //
//     Sets the values of the state variables  //
// Return value:                               //
//     None                                    //
/////////////////////////////////////////////////
function game_state_machine__play__removePegs__entry()
{
    game_core.substate = GAME_FUNC__SUBSTATE__PLAY__REMOVE_PEGS;
    game_core.task     = GAME_FUNC__SUBSTATE__PLAY__REMOVE_PEGS__BUILD_PEG_LIST;

    // Reset the peg list to empty
    remove_pegs_list = [];
} // End of game_state_machine__play__removePegs__entry()

////////////////////////////////////////////////////////////////
// game_state_machine__play__removePegs                       //
// Function:                                                  //
//     Runs the remove pegs state                             //
//     Makes sure all the hit pegs are removed from the board //
// Return value:                                              //
//     None                                                   //
////////////////////////////////////////////////////////////////
function game_state_machine__play__removePegs()
{
    // Determine action based on the remove peg tasks
    switch (game_core.task)
    {
        // Starting the timer
        case GAME_FUNC__SUBSTATE__PLAY__REMOVE_PEGS__BUILD_PEG_LIST:
        {
            // Get all the pegs that need to be removed
            remove_pegs_list = game_GetAllHitPegs();

            // Transition to the next state
            game_core.task = GAME_FUNC__SUBSTATE__PLAY__REMOVE_PEGS__DELETE_PHASE;

            break;
        } // End of case GAME_FUNC__SUBSTATE__PLAY__REMOVE_PEGS__BUILD_PEG_LIST

        // Removing the pegs
        case GAME_FUNC__SUBSTATE__PLAY__REMOVE_PEGS__DELETE_PHASE:
        {
            // Determine if we have not yet removed all the pegs
            if (remove_pegs_list.length > 0)
            {
                // Determine if we started the removal timer
                if (0 == remove_pegs_timer_start)
                {
                    // Set the timer flag
                    remove_pegs_timer_start = 1;

                    // Get a timestamp from GAME_FUNC__STATE__MACHINE__REMOVE_PEG__TIME seconds in the future
                    retrieve_pegs_timestamp = game_core.time.getFutureTimeSeconds(GAME_FUNC__STATE__MACHINE__REMOVE_PEG__TIME);

                    if (DEBUG_MODE)
                    {
                        console.log("Time (Now, Future): (" + game_core.time.now + ", " + retrieve_pegs_timestamp + ")");
                    }

                    // Remove one peg from the front of the list
                    // Splice returns the removed items within an array
                    var peg = remove_pegs_list.splice(0, 1)[0];

                    // Remove the peg from all the other lists
                    peg.remove();
                } // End of if (0 == remove_pegs_timer_start)
                else
                {
                    // Wait for the timer to expire
                    if (game_core.time.hasExpired(retrieve_pegs_timestamp))
                    {
                        // Reset the start timer flag so it will begin again
                        remove_pegs_timer_start = 0;
                    } // End of if (game_core.time.hasExpired(retrieve_pegs_timestamp))

                } // End of else (of if (0 == remove_pegs_timer_start))

            } // End of if (remove_pegs_list.length > 0)
            else
            {
                // All the pegs have been removed
                game_state_machine__play__retrieveBall__entry();
            } // End of else (of if (remove_pegs_list.length > 0))

            break;
        } // End of case GAME_FUNC__SUBSTATE__PLAY__REMOVE_PEGS__DELETE_PHASE

        default:
        {
            break;
        } // End of default

    } // End of switch (game_core.task)

} // End of game_state_machine__play__removePegs()

///////////////////////////////////////////////////
// game_state_machine__play__retrieveBall__entry //
// Function:                                     //
//     Enters the retrieve ball state            //
// Return value:                                 //
//     None                                      //
///////////////////////////////////////////////////
function game_state_machine__play__retrieveBall__entry()
{
    game_core.substate = GAME_FUNC__SUBSTATE__PLAY__RETRIEVE_BALL;
} // End of game_state_machine__play__retrieveBall__entry()

///////////////////////////////////////////////////////////////////
// game_state_machine__play__retrieveBall                        //
// Function:                                                     //
//     Runs the retrieve ball state                              //
//     Plays any animations for the ball returning to the cannon //
// Return value:                                                 //
//     None                                                      //
///////////////////////////////////////////////////////////////////
function game_state_machine__play__retrieveBall()
{
    // To do:
    // Animate the ball coming back into the cannon

    // Reset the ball pitch noise back to C4 (or a value of 0)
    GAME_PEG__Current_Pitch = 0;

    // Show the ball back in the cannon
    game_player_cannon.showBall();

    // Reset the cannon so it can fire again
    game_player_cannon.resetCannonball();

    // Transition to the 'check finished' substate
    game_state_machine__play__readyToFire__entry();

} // End of game_state_machine__play__retrieveBall()

////////////////////////////////////////////////////
// game_state_machine__play__checkFinished__entry //
// Function:                                      //
//     Enters the check finished state            //
// Return value:                                  //
//     None                                       //
////////////////////////////////////////////////////
function game_state_machine__play__checkFinished__entry()
{
    game_core.substate = GAME_FUNC__SUBSTATE__PLAY__CHECK_FINISHED;
} // End of game_state_machine__play__checkFinished__entry()

/////////////////////////////////////////////
// game_state_machine__play__checkFinished //
// Function:                               //
//     Decides if the game is finished     //
// Return value:                           //
//     None                                //
/////////////////////////////////////////////
function game_state_machine__play__checkFinished()
{
    var pegs_left = game_CountAllPegs();

    // Determine if there are any pegs still left
    if (pegs_left > 0)
    {
        // There's some pegs left
        game_state_machine__play__removePegs__entry();
    }
    else
    {
        // There are no pegs left

        game_level.unloadLevel();

        // Todo: transition to a game over menu or something instead of transitioning to the main menu
        game_state_machine__menu__entry()
    }
} // End of game_state_machine__play__checkFinished()