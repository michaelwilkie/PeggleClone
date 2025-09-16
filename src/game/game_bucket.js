///////////////////////////////////////////////////////////////////
// game_bucket.js                                                //
// Contains the Game_Bucket object that catches the cannon balls //
///////////////////////////////////////////////////////////////////
"use strict";
/*
    Bucket - Catches cannon balls and gives it back to the player

    /1/___2___\3\:
          /1/   - Left wall            Collides with the cannonball
          \2\   - Right wall           Collides with the cannonball
        ___3___ - Ball capture area    Does NOT collide with the cannonball

        Left Wall            Capture Area                  Right Wall
           _                                                   _
          / | Trapezoid                             Trapezoid | \
         /  |            +----Rectangle----+                  |  \
        /___|            +-----------------+                  |___\

    See:
    Matter.Bodies.trapezoid(x, y, width, height, slope, [options])
    Matter.Bodies.rectangle(x, y, width, height, [options])

    +--------SCREEN_WIDTH-------+
    |                           |
    |                           |
    |                           |
    |        Game Screen        |
    |                           | SCREEN_HEIGHT
    |                           |
    |          Bucket           |
    |         _      _          |
    |        /_|____|_\         | Bucket Height
    +---------------------------+

    Bucket Position:
        x = SCREEN_WIDTH / 2
        y = SCREEN_HEIGHT - Bucket Height
*/

/////////////////////////////////////
// Render constants
const GAME_BUCKET__DEFAULT__FILLSTYLE    = 'green' ; // [String]
const GAME_BUCKET__DEFAULT__STROKESTYLE  = 'lime'  ; // [String]
const GAME_BUCKET__DEFAULT__LINE_WIDTH   = 5       ; // [Number]
const GAME_BUCKET__DEFAULT__IS_STATIC    = true    ; // [Boolean]

/////////////////////////////////////
// Wall constants
const GAME_BUCKET__WALL__WIDTH           = 40      ; // [Number] Width of the bucket trapezoids
const GAME_BUCKET__WALL__HEIGHT          = 20      ; // [Number] Height of the bucket trapezoids
const GAME_BUCKET__WALL__SLOPE           = 0.7     ; // [Number] Slope of the trapezoid

/////////////////////////////////////
// Bucket swaying constants
const GAME_BUCKET__SCALAR__SIN_PERIOD    = 0.001   ; // [Number] Period of the sine wave for the swaying of the bucket
const GAME_BUCKET__SCALAR__SIN_MAGNITUDE = 300     ; // [Number] The magnitude of the swaying for the bucket

/////////////////////////////////////
// Capture area constants
const GAME_BUCKET__CAPTURE_AREA__WIDTH   = 150     ; // [Number] Width of the bucket capture area
const GAME_BUCKET__CAPTURE_AREA__HEIGHT  =  10     ; // [Number] Height of the bucket capture area

/////////////////////////////////////
// Positional constants

// Place the bucket in the middle, horizontally
const GAME_BUCKET__POSITION__BUCKET_X   = SCREEN_WIDTH / 2;

// Place the bucket near the bottom vertically, making sure it's away from the bottom a little bit
const GAME_BUCKET__POSITION__BUCKET_Y   = (SCREEN_HEIGHT -
                                           (GAME_BUCKET__WALL__HEIGHT > GAME_BUCKET__CAPTURE_AREA__HEIGHT ?
                                            GAME_BUCKET__WALL__HEIGHT : GAME_BUCKET__CAPTURE_AREA__HEIGHT)
                                          );

class Game_Bucket
{
    constructor()
    {
        // Render options
        this.render_options =
        {
            isStatic: true,
            render:
            {
                visible    : true,
                fillStyle  : GAME_CANNONBALL__DEFAULT__FILLSTYLE,
                strokeStyle: GAME_CANNONBALL__DEFAULT__STROKESTYLE,
                lineWidth  : GAME_CANNONBALL__DEFAULT__LINE_WIDTH
            } // End of render{}

        } // End of render_options{}

        this.MatterJS_body_wall_left    = this.createLeftWall()   ;
        this.MatterJS_body_wall_right   = this.createRightWall()  ;

        // Create the capture area, more than a simple MatterJS body
        this.game_capture_area          = new Game_Capture_Area();

        // Contains all the components of the bucket as a single MatterJS Body
        this.MatterJS_bucket            = this.createBucket();

        // Make the bucket immovable
        game_core.MatterJS_Body.setStatic(this.MatterJS_bucket, true);

    } // End of Game_Bucket.constructor()

    /////////////////////////////////////////
    // Game_Bucket.update                  //
    // Function:                           //
    //     Moves the bucket back and forth //
    // Return value:                       //
    //     None                            //
    /////////////////////////////////////////
    update()
    {
        // Generate the x position
        var x_position = 
            (GAME_BUCKET__POSITION__BUCKET_X                 ) + // Start from the middle
            (GAME_BUCKET__SCALAR__SIN_MAGNITUDE                * // How far the bucket moves side to side
                Math.sin(
                    game_core.MatterJS_engine.timing.timestamp * // Time variable
                    GAME_BUCKET__SCALAR__SIN_PERIOD              // How fast the bucket moves
                )
            );

        // Set the new position
        game_core.MatterJS_Body.setPosition
        (
            this.MatterJS_bucket,                                  // [MatterJS Body] Body
            { x: x_position, y: this.MatterJS_bucket.position.y }, // [Object] Position
            true                                                   // [Boolean] Calculate velocity from the old position
        );
    } // End of Game_Bucket.update()

    /////////////////////////////////////////////
    // Game_Bucket.createLeftWall              //
    // Function:                               //
    //     Creates the left wall of the bucket //
    // Return value:                           //
    //     MatterJS Body                       //
    /////////////////////////////////////////////
    createLeftWall()
    {
        // Put it in the middle
        var x = SCREEN_WIDTH / 2;

        // Move it out of the capture area's way to the left (-)
        x = x - (GAME_BUCKET__CAPTURE_AREA__WIDTH / 2);

        // Place it near the bottom
        var y = GAME_BUCKET__POSITION__BUCKET_Y;

        var return_body = game_core.MatterJS_Bodies.trapezoid
        (
            x                         , // x
            y                         , // y
            GAME_BUCKET__WALL__WIDTH  , // width
            GAME_BUCKET__WALL__HEIGHT , // height
            GAME_BUCKET__WALL__SLOPE  , // slope
            this.render_options         // [options]
        );

        return return_body;
    } // End of Game_Bucket.createLeftWall()

    //////////////////////////////////////////////
    // Game_Bucket.createRightWall              //
    // Function:                                //
    //     Creates the right wall of the bucket //
    // Return value:                            //
    //     MatterJS Body                        //
    //////////////////////////////////////////////
    createRightWall()
    {
        // Put it in the middle
        var x = GAME_BUCKET__POSITION__BUCKET_X;

        // Move it out of the capture area's way to the right (+)
        x = x + (GAME_BUCKET__CAPTURE_AREA__WIDTH / 2);

        // Place it near the bottom
        var y = GAME_BUCKET__POSITION__BUCKET_Y;

        var return_body = game_core.MatterJS_Bodies.trapezoid
        (
            x                         , // x
            y                         , // y
            GAME_BUCKET__WALL__WIDTH  , // width
            GAME_BUCKET__WALL__HEIGHT , // height
            GAME_BUCKET__WALL__SLOPE  , // slope
            this.render_options         // [options]
        );

        return return_body;
    } // End of Game_Bucket.createRightWall()

    //////////////////////////////////////////////////////////////////
    // Game_Bucket.createBucket                                     //
    // Function:                                                    //
    //     Puts all the Matter.Body member variables into one array //
    // Return value:                                                //
    //     MatterJS Body                                            //
    //////////////////////////////////////////////////////////////////
    createBucket()
    {
        return game_core.MatterJS_Body.create({
            parts: [this.MatterJS_body_wall_left, this.MatterJS_body_wall_right, this.game_capture_area.getBody()],
            render: this.render_options
        });
    } // End of Game_Bucket.createBucket()

    /////////////////////////////////////////////////////
    // Game_Bucket.getBody                             //
    // Function:                                       //
    //     Returns the body object of the bucket       //
    //     (the bucket that contains all other bodies) //
    // Return value:                                   //
    //     MatterJS Body                               //
    /////////////////////////////////////////////////////
    getBody()
    {
        return this.MatterJS_bucket;
    } // End of Game_Bucket.getBody()

    ////////////////////////////////////////
    // Game_Bucket.addToWorld             //
    // Function:                          //
    //     Adds the bucket from the world //
    // Return value:                      //
    //     None                           //
    ////////////////////////////////////////
    addToWorld()
    {
        game_AddBodyToWorld(this.MatterJS_bucket);
    } // End of addToWorld()

    ///////////////////////////////////////////
    // Game_Bucket.removeFromWorld           //
    // Function:                             //
    //     Removes the bucket from the world //
    // Return value:                         //
    //     None                              //
    ///////////////////////////////////////////
    removeFromWorld()
    {
        game_RemoveBodyFromWorld(this.MatterJS_bucket);
    } // End of Game_Bucket.removeFromWorld()

} // End of class Game_Bucket

////////////////////////////////////////////////////////////////
// Resolving circular references, putting the Capture Area class with the Bucket class

class Game_Capture_Area extends Game_PeggleObject
{
    constructor()
    {
        super();

        // Set the object's type
        this.iType = GAME_OBJECT_TYPE.CAPTURE_AREA;

        // Create the capture area
        this.MatterJS_body = this.createCaptureArea();

        this.MatterJS_body.game_reference = this;

    } // End of constructor()

    ///////////////////////////////
    // Game_Capture_Area.hit     //
    // Function:                 //
    //     Runs the hit function //
    // Return value:             //
    //     None                  //
    ///////////////////////////////
    hit(cannon_ball)
    {
        // Make the ball disappear
        if (cannon_ball.getType() == GAME_OBJECT_TYPE.BALL)
        {
            game_level.removeCannonballFromList(cannon_ball);
        }
    } // End of Game_Capture_Area.hit()

    ////////////////////////////////////////////////
    // Game_Capture_Area.createCaptureArea        //
    // Function:                                  //
    //     Creates the capture area of the bucket //
    // Return value:                              //
    //     MatterJS Body                          //
    ////////////////////////////////////////////////
    createCaptureArea()
    {
        // Put it in the middle
        var x = GAME_BUCKET__POSITION__BUCKET_X;

        // Place it near the bottom
        var y = GAME_BUCKET__POSITION__BUCKET_Y;

        var return_body = game_core.MatterJS_Bodies.rectangle
        (
            x                                 , // x
            y                                 , // y
            GAME_BUCKET__CAPTURE_AREA__WIDTH  , // width
            GAME_BUCKET__CAPTURE_AREA__HEIGHT , // height
            this.render_options                 // [options]
        );

        return return_body;
    } // End of Game_Capture_Area.createCaptureArea()

    /////////////////////////////////////////////////////
    // Game_Capture_Area.getBody                       //
    // Function:                                       //
    //     Returns the body object of the capture area //
    // Return value:                                   //
    //     MatterJS Body                               //
    /////////////////////////////////////////////////////
    getBody()
    {
        return this.MatterJS_body;
    } // End of Game_Capture_Area.getBody()

} // End of class Game_Capture_Area
