///////////////////////////////////////////////////////////
// game_globals.js                                       //
// Contains global variables used throughout the program //
///////////////////////////////////////////////////////////
"use strict";

var DEBUG_MODE                      = false     ; // [Boolean] Flag determining whether to print any debug statements

var game_level_selected             = null      ; // [Level object] Current level selected
var game_level_loaded               = false     ; // [Boolean] Flag determining whether the level loading phase has finished

var game_canvas                     = null      ; // [Canvas Object]
var game_ctx                        = null      ; // [Canvas Context Object]

var game_player                     = null      ; // [Entity Object    ] Player object
var game_player_cannon              = null      ; // [Game_PlayerCannon] Player cannon object
var game_player_camera              = null      ; // [Camera Object    ] Player camera object
var game_level                      = null      ; // [Level Object     ] Level object the player will be confined within
var game_wireframe_enabled          = false     ; // [Boolean          ] Wireframe enabled flag
var game_bucket                     = null      ; // [Game_Bucket      ] Object that captures cannon balls

var GAME_MEDIA_DIRECTORY            = 'images/assets/';
var GAME_SOUND_DIRECTORY            = 'sound/effects/';

var game_matterjs_balls             = []        ; // [Array<Matter.Body>] Contains an array of all the pegs and cannon balls per frame
var game_objects_list               = []        ; // [Array<Object>] Contains all the items in a level

const GAME_MODE_ENUM = {                        // game mode enumerator
    EDIT_MODE: 0,                               // level editing mode
    PLAY_MODE: 1                                // normal playing mode
};

// The game was originally tested with a 144hz monitor
// So different refresh rate monitors will affect the speed of the game
// Timescale was adjusted to 0.25 (whatever this means to Matter JS)
// 0.25 will be too slow for 60hz so it will need to be multiplied by
// the ratio of 144hz to 0.25
// The product of 144hz and 0.25 is 36
// So the proper timescale for 60hz = 60 / 36 = 0.60
const GAME_TIMESCALE_FACTOR = 36 // [Number] Number to scale refresh rate by for normal game speed

var game_core = {
    animation_timer : 35                        ,   // [Number] time in milliseconds between animation frame
    fps             : 60                        ,   // [Number] Framerate (current not used)
    friction        : {x:  1.0  , y:  1.0}      ,   // [Object] Default friction for all entities
    gravity         : {x:  0.0  , y:  5.0}      ,   // [Object] Default gravity for all entities
    keyhandler      : null                      ,   // [Object] User input handler
    max_velocity    : {x: 20.0  , y: 20.0}      ,   // [Object] Default max velocity for all entites
    state           : 0                         ,   // [Number] Game's current state
    substate        : 0                         ,   // [Number] Game's current substate
    task            : 0                         ,   // [Number] Game's current task
    time            : null                          // [Object] GameTime object, for keeping track of game's time/tickrate
};

const GAME_OBJECT_TYPE = {
    BALL        : 'ball'        ,
    PEG         : 'peg'         ,
    CAPTURE_AREA: 'capture_area',
    OTHER       : 'other'
};

//////////////////////////////////////////////
//              Game Screen
//
//             SCREEN_WIDTH
//  ________________|__________________
// |                                   |
//
// +-100-+----------800----------+-100-+ -+
// |     |                       |     |  |
// |  •  |      •••              |     |  |
// |  •  |   • •          • •    |     |  |
// |  •  |    •     •    • • •   |     |  |--- SCREEN_HEIGHT
// |  •  |  • • •         • •    |     |  |
// |  •  |            • •        |     |  |
// |  •  |{-----GAME_WIDTH------}|     |  |
// +-----+-----------------------+-----+ -+
//
// |     |
// +-----+
//    |
// SCREEN_COLUMN_PADDING
//
//////////////////////////////////////////////
const BOARD_WIDTH           = 800                                       ; // [Number] Base size of the game width (not including ui elements that go wider than that)
const SCREEN_WIDTH          = 1200                                      ; // [Number] Game canvas width in pixels
const SCREEN_HEIGHT         = 800                                       ; // [Number] Game canvas height in pixels
const SCREEN_COLUMN_PADDING = (SCREEN_WIDTH - BOARD_WIDTH) / 2          ; // [Number] Logical grouping of a portion of the game canvas
const GAME_WIDTH            = SCREEN_WIDTH - (2 * SCREEN_COLUMN_PADDING); // [Number] Width of the screen that the balls bounce around in
const GAME_HEIGHT           = SCREEN_HEIGHT                             ; // [Number] Height of the screen that the balls bounce around in