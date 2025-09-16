///////////////////////////////////////////////////////////
// initialize.js                                         //
// All code needed to prepare the game for the main loop //
///////////////////////////////////////////////////////////
"use strict";

// Canvas frame update handling
var vendors = ['webkit', 'moz'];
for (var x = 0; x < vendors.length && !window.requestAnimationFrame; ++x) 
{
    window.requestAnimationFrame = window[vendors[x] + 'RequestAnimationFrame'];
    window.cancelAnimationFrame = window[vendors[x] + 'CancelAnimationFrame'] || window[vendors[x] + 'CancelRequestAnimationFrame'];
}

$(document).ready(function () 
{
    // Get DOM elements
    game_canvas = $("#html_canvas")[0];
    game_ctx    = game_canvas.getContext('2d');

    // There is no UI canvas so I'm using the game's canvas
    ui_canvas   = game_canvas;
    ui_ctx      = game_ctx;

    // Loading images and sounds
    image_initialize();
    sound_initialize();

    // Initialize the game_core object (hook up the MatterJS library into the game_core object as an interface to the library)
    initialize_GameCoreObject();

    // Initialize physics library
    initialize_MatterJSObjects();

    // Initialize game classes (non-MatterJS stuff)
    initialize_GameClasses()

    console.log("Game resolution: " + SCREEN_WIDTH + " " + SCREEN_HEIGHT);

    // Set up the 'physical' objects in the scene
    initialize_SetupScene();

    // Run the scene
    initialize_RunScene();

    // Handle user input and game collision handling
    initialize_EventHandling();

    // Make sure the screen's refresh rate matches how fast the game should run
    window.requestAnimationFrame(initialize_DetermineGameTimeScale);

}); // End of $(document).ready

function PeggleClone()
{
    window.requestAnimationFrame(PeggleClone);

    // Run the MatterJS engine updates
    game_core.MatterJS_Engine.update
    (
        game_core.MatterJS_engine
    );

    // Run my internal game updates
    game();

} // End of PeggleClone()

///////////////////////////////////////////////////////////////////////////////////
// initialize_DetermineGameTimeScale                                             //
// Function:                                                                     //
//     Gathers time difference samples and determines the frame rate of the game //
// Return value:                                                                 //
//     None                                                                      //
///////////////////////////////////////////////////////////////////////////////////
var timescale_timer        = 0       ; // [Number] Flag to make sure setTimeout is called once
var timescale_time_seconds = 3 * 1000; // [Number] Time in seconds we'll wait for the refresh rate to be calculated
var stop_determining_fps   = 0       ; // [Number] Flag to get the window to stop requesting animation frame from the DetermineGameTimeScale function
var monitor_refresh_rate   = 0       ; // [Number] Refresh rate
var time_list              = []      ; // [Array<Number>] Time difference list 
var time_limit_hit         = 0       ; // [Number] Flag to determine when it's time to start the game
function initialize_DetermineGameTimeScale(time_now)
{
    // Determine if the stop flag is not set
    if (0 == stop_determining_fps)
    {
        // Recall this function in case the timer has not expired
        window.requestAnimationFrame(initialize_DetermineGameTimeScale);
    }

    // Determine if the set refresh rate timer has not started
    if (0 == timescale_timer)
    {
        // Set the timer flag to 1
        timescale_timer = 1;

        // Start the timer for the refresh rate function
        setTimeout(initialize_SetTimeScaleByRefreshRate, timescale_time_seconds);

    } // End of if (0 == timescale_timer)

    time_list.unshift(time_now);

    if (time_list.length > 10) 
    {
        // Toss the first item since 'now' is undefined in the first frame
        time_list.pop();

        // Store the next item in the list
        var t0 = time_list.pop();

        // Calculate the refresh rate
        monitor_refresh_rate = Math.floor(1000 * 10 / (time_now - t0));

    } // End of if (time_list.length > 10)

} // End of initialize_DetermineGameTimeScale(time_now)

/////////////////////////////////////////////////////////////////////////////
// initialize_SetTimeScaleByRefreshRate                                    //
// Function:                                                               //
//     Given a refresh rate, it will set the Matter JS Engine's time scale //
// Return value:                                                           //
//     None                                                                //
/////////////////////////////////////////////////////////////////////////////
function initialize_SetTimeScaleByRefreshRate()
{
    // Set the time limit hit flag
    time_limit_hit = 1;

    // Set the stop flag for determining game time scale
    stop_determining_fps = 1;

    // Different screen refresh rates
    var refresh_rates = [60, 75, 120, 144, 240];

    //////////////////////////////////////////////////////
    // Code source: https://stackoverflow.com/questions/6131051/is-it-possible-to-find-out-what-is-the-monitor-frame-rate-in-javascript
    // Find the closest refresh rate in the array (in case FPS counter isn't very accurate)
    var determined_refresh_rate = refresh_rates.reduce(function(prev, curr) {
      return (Math.abs(curr - monitor_refresh_rate) < Math.abs(prev - monitor_refresh_rate) ? curr : prev);
    });

    // Set the game's timescale based on the refresh rate
    game_core.MatterJS_engine.timing.timeScale = GAME_TIMESCALE_FACTOR / determined_refresh_rate;

    // Log the refresh rate
    console.log("Monitor refresh rate: " + determined_refresh_rate);

    // Call the game loop function
    window.requestAnimationFrame(PeggleClone);

} // End of initialize_SetTimeScaleByRefreshRate()

////////////////////////////////////////////////////////////////////
// initialize_GameCoreObject                                      //
// Function:                                                      //
//     Interfaces the game's core object with Matter JS libraries //
// Return value:                                                  //
//     None                                                       //
////////////////////////////////////////////////////////////////////
function initialize_GameCoreObject()
{
    // Initialize game-time-keeping pbject
    game_core.time = new GameTime();
    game_core.time.tick();

    game_core.MatterJS_Engine    = Matter.Engine   ; // The namespace
    game_core.MatterJS_engine    = null            ; // The object

    game_core.MatterJS_Runner    = Matter.Runner   ; // The namespace
    game_core.MatterJS_runner    = null            ; // The object

    game_core.MatterJS_Render    = Matter.Render   ; // The namespace
    game_core.MatterJS_render    = null            ; // The object

    game_core.MatterJS_Vector    = Matter.Vector   ; // The namespace

    game_core.MatterJS_Body      = Matter.Body     ; // Making changes to individual Bodies
    game_core.MatterJS_Bodies    = Matter.Bodies   ; // For bodies in general (creating them and such)

    game_core.MatterJS_Composite = Matter.Composite; // For adding objects to the world

    game_core.MatterJS_Collision = Matter.Collision; // For collision detection
    game_core.MatterJS_Detector  = Matter.Detector ; // For collision detection

    game_core.MatterJS_Events    = Matter.Events   ; // For collision events

} // End of initialize_GameCoreObject()

//////////////////////////////////////////////////
// initialize_EventHandling                     //
// Function:                                    //
//     Initializes click/key/collision handling //
// Return value:                                //
//     None                                     //
//////////////////////////////////////////////////
function initialize_EventHandling()
{
    // Create KeyHandler object and attach it to the game_core object
    game_core.keyhandler = new KeyHandler();

    // Attach key-listener to the window, this is what it will do when you press a key
    window.onkeydown = function(e)
    {
        var key = e.code;

        // Prevent space bar from scrolling the page
        if(e.keyCode == 32 && e.target == document.body) 
        {
            e.preventDefault();
        }

        game_core.keyhandler.keydown(key);
    }

    // Attach key-listener to the window, this is what it will do when you release a key
    window.onkeyup = function(e)
    {
        var key = e.code;
        game_core.keyhandler.keyup(key);
    }

    ui_canvas.addEventListener('wheel', function (event)
    {
        ui_mouse_wheel(event);

        // Returning false so you don't scroll the whole HTML page by accident
        return false;
    });

    ui_canvas.addEventListener('touchstart', (event) => 
    {
        console.log(event);
    });

    ui_canvas.addEventListener('touchmove', (event) => 
    {
       console.log(event);
    });

    ui_canvas.addEventListener('touchend', (event) => 
    {
      console.log(event);
    });

    ui_canvas.addEventListener('mousedown', ui_mouse_down);
    ui_canvas.addEventListener('mousemove', ui_mouse_move);
    ui_canvas.addEventListener('mouseup'  , ui_mouse_up  );

    // Handle collision events signalled by Matter JS
    game_core.MatterJS_Events.on(game_core.MatterJS_engine, 'collisionStart', game_CollisionEvents);

} // End of initialize_EventHandling()

////////////////////////////////////////////////////////////////////////
// initialize_GameClasses                                             //
// Function:                                                          //
//     Initializes essential user interface classes, and game classes //
// Return value:                                                      //
//     None                                                           //
////////////////////////////////////////////////////////////////////////
function initialize_GameClasses()
{
    // Create the main menu instance and add it to the ui component list
    ui_main_menu = new UI_MainMenu();
    ui_component_list.push(ui_main_menu);

    // Create the game stats instance
    ui_game_stats = new UI_Game_Stats();
    // Not adding this to the component list because that list is iterated in the menus only
    // ui_component_list.push(ui_game_stats);

    // Create the other essential game objects
    game_player_cannon = new Game_PlayerCannon(SCREEN_WIDTH / 2, 0);
    game_bucket        = new Game_Bucket();
    game_level         = new Game_Level();

} // End of initialize_GameClasses()

////////////////////////////////////////////////////////////////////////////////////
// initialize_MatterJSObjects                                                     //
// Function:                                                                      //
//     Initializes the Matter JS engine objects with the default rendering values //
// Return value:                                                                  //
//     None                                                                       //
////////////////////////////////////////////////////////////////////////////////////
function initialize_MatterJSObjects()
{
    // Initialize the Matter JS Engine object
    game_core.MatterJS_engine = game_core.MatterJS_Engine.create();

    // Initialize the Matter JS Render object
    game_core.MatterJS_render = game_core.MatterJS_Render.create({
        element: document.body,
        engine: game_core.MatterJS_engine,
        canvas: game_canvas,
        options: {
            width : SCREEN_WIDTH,
            height: SCREEN_HEIGHT,
            wireframes: game_wireframe_enabled
        } // End of options{}
    });

} // End of initialize_MatterJSObjects()

///////////////////////////////////////////
// initialize_SetupScene                 //
// Function:                             //
//     Adds all the objects to the scene //
// Return value:                         //
//     None                              //
///////////////////////////////////////////
function initialize_SetupScene()
{
    // Gather a list of objects to be added to the scene
    var bodies_list = [];

    // Create variable for walls' widths
    var wall_default_width = 20;

    // Create the outer boundaries so balls can't escape
    bodies_list.push(new Game_Wall(SCREEN_WIDTH / 2                  ,               0,         GAME_WIDTH, wall_default_width)); // Ceiling
    bodies_list.push(new Game_Wall(SCREEN_COLUMN_PADDING             , GAME_HEIGHT / 2, wall_default_width,        GAME_HEIGHT)); // Left wall
    bodies_list.push(new Game_Wall(SCREEN_COLUMN_PADDING + GAME_WIDTH, GAME_HEIGHT / 2, wall_default_width,        GAME_HEIGHT)); // Right wall

    // Add the player cannon to the list
    bodies_list.push(game_player_cannon);

    // Add the bucket to the list
    bodies_list.push(game_bucket);

    for (var i = 0; i < bodies_list.length; i++)
    {
        // Add all of the bodies to the world
        game_AddBodyToWorld(bodies_list[i].getBody());
    }

} // End of initialize_SetupScene()

//////////////////////////////////////////////////////////////////////
// initialize_RunScene                                              //
// Function:                                                        //
//     Calls the run functions of the Matter JS renderer and runner //
// Return value:                                                    //
//     None                                                         //
//////////////////////////////////////////////////////////////////////
function initialize_RunScene()
{
    // Start the renderer
    game_core.MatterJS_Render.run(game_core.MatterJS_render)

    // Initialize the Matter JS Runner Object create runner
    game_core.MatterJS_runner = game_core.MatterJS_Runner.create();

    // Run the physics engine
    game_core.MatterJS_Runner.run
    (
        game_core.MatterJS_runner,
        game_core.MatterJS_engine
    );

} // End of initialize_RunScene()