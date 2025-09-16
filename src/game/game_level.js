////////////////////////////////////////////////////////////////////////////////////
// level.js                                                                       //
//     Establishes boundaries that all entities (that move) should remain inside. //
//     Background images are optional.                                            //
//                                                                                //
//     If a background image is specified, then the level boundaries will be      //
//     the same as the dimensions of the image.                                   //
//     If a background image is not specified, then the level boundaries will be  //
//     800 by 800.                                                                //
////////////////////////////////////////////////////////////////////////////////////
"use strict";

const GAME_LEVEL__OUT_OF_BOUNDS__DISTANCE_Y = 900; // [Number] Coordinate to reach before considering a ball out of bounds

class Game_Level
{
    constructor()
    {
        this.background_music_instance = null ; // [CreateJS Music Object] Music Object instance so we can stop it if we want to
        this.background_music_src      = null ; // [String ] Path to the music file for the level
        this.background_music_playing  = false; // [boolean] Flag checking if the level music is playing
        this.background_render_options = null ; // [Object ] Rendering configuration for MatterJS
        this.started_loading           = false; // [Boolean] Flag to determine if the level has started loading
        this.finished_loading          = false; // [Boolean] Flag to determine if the level has finished loading
        this.cannon_balls_list         = []   ; // [Array<Game_Cannonball>] List of cannon balls in play
    }

    /////////////////////////////////////////////////
    // Game_Level.loadLevel                        //
    // Function:                                   //
    //     Loads the json file data into the level //
    // Return value:                               //
    //     None                                    //
    /////////////////////////////////////////////////
    loadLevel(level_json_object)
    {
        this.started_loading = true;

        this.background_render_options = {
            isStatic: true, // Does not move
            isSensor: true, // Does not collide
            render: {
                sprite: {
                    texture: level_json_object.level_image_path,
                    xScale: 1,
                    yScale: 1
                }
            }
        };

        // Create the background image Body as a rectangle
        this.MatterJS_background = game_core.MatterJS_Bodies.rectangle
        (
            SCREEN_WIDTH / 2, SCREEN_HEIGHT / 2, // x, y
                           1,                 1, // width, height
            this.background_render_options       // render config
        ); 

        // Add the background body to the world
        game_AddBodyToWorld(this.MatterJS_background);

        // Move all the pegs over one column over
        for (var i = 0 ; i < level_json_object.peg_list.length; i++)
        {
            level_json_object.peg_list[i].x += SCREEN_COLUMN_PADDING;
        } // End of for (var i = 0 ; i < level_json_object.peg_list.length; i++)

        // Set the background music
        this.setLevelMusic(level_json_object.level_music_path);

        // Add the pegs to the level (not the level object)
        game_AddPegs(level_json_object.peg_list);

        // Set the level finished loading flag
        this.finished_loading = true;

    } // End of Game_Level.loadLevel(level_json_object)

    //////////////////////////////////////////////////////////////////////////////////////////
    // Game_Level.unloadLevel                                                               //
    // Function:                                                                            //
    //     Unloads (or simply resets some internal flags) the level so another one can load //
    // Return value:                                                                        //
    //     None                                                                             //
    //////////////////////////////////////////////////////////////////////////////////////////
    unloadLevel()
    {
        // Reset flags
        this.resetLevelLoadFlags();

        // Stop the current level music
        this.stopMusic()
    }

    /////////////////////////////////////
    // Game_Level.resetLevelLoadFlags  //
    // Function:                       //
    //     Resets the level load flags //
    // Return value:                   //
    //     None                        //
    /////////////////////////////////////
    resetLevelLoadFlags()
    {
        this.started_loading = false;
        this.finished_loading = false;
    } // End of Game_Level.resetLevelLoadFlags()

    ////////////////////////////////////
    // Game_Level.drawBackground      //
    // Function:                      //
    //     Draws the level background //
    // Return value:                  //
    //     None                       //
    ////////////////////////////////////
    drawBackground()
    {

    } // End of Game_Level.drawBackgound()

    //////////////////////////////////////////////
    // Game_Level.hasFinishedLoading            //
    // Function:                                //
    //     Returns whether the level has loaded //
    // Return value:                            //
    //     None                                 //
    //////////////////////////////////////////////
    hasFinishedLoading()
    {
        return this.finished_loading;
    } // End of Game_Level.hasFinishedLoading()

    //////////////////////////////////////////////
    // Game_Level.hasStartedLoading             //
    // Function:                                //
    //     Returns whether the level has loaded //
    // Return value:                            //
    //     None                                 //
    //////////////////////////////////////////////
    hasStartedLoading()
    {
        return this.started_loading;
    } // End of Game_Level.hasStartedLoading()

    ///////////////////////////////////////////////////////
    // Game_Level.numberOfBallsInPlay                    //
    // Function:                                         //
    //     Gets the number of cannon balls on the screen //
    // Return value:                                     //
    //     Number                                        //
    ///////////////////////////////////////////////////////
    numberOfBallsInPlay()
    {
        return this.cannon_balls_list.length;
    } // end of Game_Level.numberOfBallsInPlay()

    //////////////////////////////////////////////////////////////////////////
    // Game_Level.cannonballsAreInBounds                                    //
    // Function:                                                            //
    //     Removes any cannon balls from the list if they are out of bounds //
    // Return value:                                                        //
    //     None                                                             //
    //////////////////////////////////////////////////////////////////////////
    cannonballsAreInBounds()
    {
        // Cannon balls to remove (if there are going to be any)
        var ball_eviction_list = [];

        for (var i = 0; i < this.cannon_balls_list.length; i++)
        {
            var ball_position = this.cannon_balls_list[i].getPosition();
            if (ball_position.y > GAME_LEVEL__OUT_OF_BOUNDS__DISTANCE_Y)
            {
                ball_eviction_list.push(this.cannon_balls_list[i]);
            }
        } // End of for (var i = 0; i < this.cannon_balls_list.length; i++)

        // Start removing the out-of-bounds balls from the list
        for (var i = 0; i < ball_eviction_list.length; i++)
        {
            this.removeCannonballFromList(ball_eviction_list[i]);
        } // End of for (var i = 0; i < ball_eviction_list.length; i++)

    } // End of Game_Level.cannonballsAreInBounds()

    ///////////////////////////////////////////////////
    // Game_Level.addCannonballToList                //
    // Function:                                     //
    //     Adds a cannon ball to the cannonball list //
    // Return value:                                 //
    //     None                                      //
    ///////////////////////////////////////////////////
    addCannonballToList(cannonball_object)
    {
        this.cannon_balls_list.push(cannonball_object);
    } // end of Game_Level.numberOfBallsInPlay()

    ////////////////////////////////////////////////////////
    // Game_Level.removeCannonballFromList                //
    // Function:                                          //
    //     Removes a cannon ball from the cannonball list //
    // Return value:                                      //
    //     None                                           //
    ////////////////////////////////////////////////////////
    removeCannonballFromList(cannonball_object)
    {
        // Remove from the cannon ball list
        for (var i = 0; i < this.cannon_balls_list.length; i++)
        {
            if (this.cannon_balls_list[i] == cannonball_object)
            {
                this.cannon_balls_list.splice(i, 1);
            }
        } // End of for (var i = 0; i < this.cannon_balls_list.length; i++)

        // Remove the object from the MatterJS world
        cannonball_object.killSelf();

    } // End of Game_Level.removeCannonballFromList()

    //////////////////////////////
    // Game_Level.playMusic     //
    // Function:                //
    //     Plays the music file //
    // Return value:            //
    //     None                 //
    //////////////////////////////
    playMusic()
    {
        // The second parameter is to enable infinite looping
        this.background_music_instance = createjs.Sound.play(this.background_music_src, {interrupt: createjs.Sound.INTERRUPT_ANY, loop:-1});
        this.background_music_playing = true;
    } // End of Game_Level.playMusic()

    //////////////////////////////
    // Game_Level.stopMusic     //
    // Function:                //
    //     Stops the music file //
    // Return value:            //
    //     None                 //
    //////////////////////////////
    stopMusic()
    {
        // The second parameter is to enable infinite looping
        this.background_music_instance.stop();
        this.background_music_playing = false;
    } // End of Game_Level.stopMusic()

    /////////////////////////////////////////
    // Game_Level.setLevelMusic            //
    // Function:                           //
    //     Sets the path of the music file //
    // Return value:                       //
    //     None                            //
    /////////////////////////////////////////
    setLevelMusic(music_path)
    {
        this.background_music_src = music_path;
    } // End of Game_Level.setLevelMusic()

} // End of class Game_Level