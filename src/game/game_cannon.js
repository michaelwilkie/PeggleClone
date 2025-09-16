///////////////////////////////////////////////////////////
// game_cannon.js                                        //
// This file contains the definition of the Cannon class //
///////////////////////////////////////////////////////////
"use strict";

// Rendering / Physics constants
const GAME_CANNON__DEFAULT__FILLSTYLE        = 'red'  ; // [String ] Default color of the cannon
const GAME_CANNON__DEFAULT__STROKESTYLE      = 'white'; // [String ] Default color of the cannon outline
const GAME_CANNON__DEFAULT__LINE_WIDTH       = 10     ; // [Number ] Thickness of the cannon outline
const GAME_CANNON__DEFAULT__STATIC           = true   ; // [Boolean] Default value of the 'staticness' of a moveable object
const GAME_CANNON__DEFAULT__CIRCLE_RADIUS    = 50     ; // [Number ] Size of the cannon base circle
const GAME_CANNON__DEFAULT__SENSOR           = true   ; // [Boolean] Flag that determines if the collision mesh triggers events instead of being used for collisions

// Barrel dimensions
const GAME_CANNON__DEFAULT__BARREL__STATIC   = false  ; // [Boolean] Value of the 'staticness' of the barrel (should not be static, the base already is)
const GAME_CANNON__DEFAULT__BARREL__OFFSET_X =  0     ; // [Number ] Adjustment to the X coordinate (Should be 0 since the cannon will be symmetrical) 
const GAME_CANNON__DEFAULT__BARREL__OFFSET_Y = 50     ; // [Number ] Adjustment to the Y coordinate
const GAME_CANNON__DEFAULT__BARREL__WIDTH    = 20     ; // [Number ] Width of the barrel attached to the cannon base
const GAME_CANNON__DEFAULT__BARREL__HEIGHT   = 80     ; // [Number ] Height of the barrel attached to the cannon base

// Ball default size / render constants
const GAME_CANNON__BALL__DEFAULT__FILLSTYLE   = 'gray' ; // [String ] Default color of the cannon
const GAME_CANNON__BALL__DEFAULT__STROKESTYLE = 'black'; // [String ] Default color of the cannon outline
const GAME_CANNON__BALL__DEFAULT__LINE_WIDTH  = 5      ; // [Number ] Thickness of the cannon outline
const GAME_CANNON__BALL__DEFAULT__RADIUS      = 10     ; // [Number ] Size of a cannonball
const GAME_CANNON__BALL__DEFAULT__STATIC      = false  ; // [Boolean] Default 'staticness' of an object
const GAME_CANNON__BALL__DEFAULT__LAUNCH_SPEED= 10     ; // [Number ] The speed a cannon ball launches

// User interaction
const GAME_CANNON__DEFAULT__PLAYER__KEY__FIRE                     = 'Space'     ; // Key to fire the cannon
const GAME_CANNON__DEFAULT__PLAYER__KEY__ROTATE__CLOCKWISE        = 'ArrowLeft' ; // Key to rotate the cannon clockwise
const GAME_CANNON__DEFAULT__PLAYER__KEY__ROTATE__COUNTERCLOCKWISE = 'ArrowRight'; // Key to rotate the cannon counterclockwise
const GAME_CANNON__DEFAULT__PLAYER__ROTATE__SPEED                 = 0.01        ; // Speed of cannon rotation

class Game_PlayerCannon extends Game_PeggleObject
{
    constructor(x, y)
    {
        super();

        // Initialize member variables
        this.MatterJS_render_options = null;
        this.spawn_position_x = x;
        this.spawn_position_y = y;

        // Remember where the cannon balls spawn for future rotation
        this.cannon_ball_spawn_position = {
            x: x,
            y: y + GAME_CANNON__DEFAULT__BARREL__HEIGHT + GAME_CANNON__BALL__DEFAULT__RADIUS
        };

        this.MatterJS_cannon_body_render_options = {
            isStatic: GAME_CANNON__DEFAULT__STATIC,
            isSensor: GAME_CANNON__DEFAULT__SENSOR,
            render: {
                fillStyle  : GAME_CANNON__DEFAULT__FILLSTYLE,
                strokeStyle: GAME_CANNON__DEFAULT__STROKESTYLE,
                lineWidth  : GAME_CANNON__DEFAULT__LINE_WIDTH
            } // End of render
        };

        this.MatterJS_cannon_body = game_core.MatterJS_Bodies.circle
        (
            x,                                    // x position
            y,                                    // y position
            GAME_CANNON__DEFAULT__CIRCLE_RADIUS,  // radius
            this.MatterJS_cannon_body_render_options
        );

        this.MatterJS_cannon_barrel_render_options = {
            isStatic: GAME_CANNON__DEFAULT__BARREL__STATIC,
            isSensor: GAME_CANNON__DEFAULT__SENSOR,
            render: {
                fillStyle: GAME_CANNON__DEFAULT__FILLSTYLE,
                strokeStyle: GAME_CANNON__DEFAULT__STROKESTYLE,
                lineWidth: GAME_CANNON__DEFAULT__LINE_WIDTH
            } // End of render
        };

        this.MatterJS_cannon_barrel = game_core.MatterJS_Bodies.rectangle
        (
            x + GAME_CANNON__DEFAULT__BARREL__OFFSET_X, // x position
            y + GAME_CANNON__DEFAULT__BARREL__OFFSET_Y, // y position
            GAME_CANNON__DEFAULT__BARREL__WIDTH,
            GAME_CANNON__DEFAULT__BARREL__HEIGHT,
            this.MatterJS_cannon_barrel_render_options
        );

        this.MatterJS_cannon_ball_render_options = {
            isStatic: GAME_CANNON__BALL__DEFAULT__STATIC,
            isSensor: GAME_CANNON__DEFAULT__SENSOR,
            visible: true,
            render: {
                fillStyle: GAME_CANNON__BALL__DEFAULT__FILLSTYLE,
                strokeStyle: GAME_CANNON__BALL__DEFAULT__RADIUS,
                lineWidth: GAME_CANNON__BALL__DEFAULT__LINE_WIDTH
            } // End of render
        };

        this.MatterJS_cannon_ball = game_core.MatterJS_Bodies.circle
        (
            x,
            y + GAME_CANNON__DEFAULT__BARREL__HEIGHT + GAME_CANNON__BALL__DEFAULT__RADIUS,
            GAME_CANNON__BALL__DEFAULT__RADIUS,
            this.MatterJS_cannon_ball_render_options
        );

        // Initialize the cannon variable (which will host all the body parts)
        this.MatterJS_cannon = null;

        // Put all the different body member variables into the MatterJS_bodies array
        this.collectBodies();

        // Make the cannon immovable
        game_core.MatterJS_Body.setStatic(this.MatterJS_cannon, true);

        // Initialize the previous angle variable
        this.previous_angle = this.MatterJS_cannon.angle;

        // Initialize the 'cannon fired' flag
        this.cannon_fired = false;

    } // End of constructor()

    //////////////////////////////////////////////////////////////////////////////////
    // Game_PlayerCannon.update                                                     //
    // Function:                                                                    //
    //     Executes all the necessary functions for this object as the program runs //
    // Return value:                                                                //
    //     Null                                                                     //
    //////////////////////////////////////////////////////////////////////////////////
    update()
    {
        // If the left rotation key has been pressed
        if (game_core.keyhandler.isDown(GAME_CANNON__DEFAULT__PLAYER__KEY__ROTATE__CLOCKWISE))
        {
            game_core.MatterJS_Body.rotate
            (
                this.MatterJS_cannon,                        // Body
                GAME_CANNON__DEFAULT__PLAYER__ROTATE__SPEED, // Rotation amount
                this.MatterJS_cannon_body.position           // Rotation point
            );
        }

        // If the right rotation key has been pressed
        if (game_core.keyhandler.isDown(GAME_CANNON__DEFAULT__PLAYER__KEY__ROTATE__COUNTERCLOCKWISE))
        {
            game_core.MatterJS_Body.rotate
            (
                this.MatterJS_cannon,
                (-1) * GAME_CANNON__DEFAULT__PLAYER__ROTATE__SPEED,
                this.MatterJS_cannon_body.position
            );
        }

        // If the fire key has been pressed
        if (game_core.keyhandler.isPressed(GAME_CANNON__DEFAULT__PLAYER__KEY__FIRE))
        {
            // Spawn a new ball and put it in the correct spot
            this.fireBall();
        }

        // Log any changes
        if (this.previous_angle != this.MatterJS_cannon.angle)
        {
            this.previous_angle = this.MatterJS_cannon.angle;
        }

    } // End of run()

    ////////////////////////////////
    // Game_PlayerCannon.fireBall //
    // Function:                  //
    //     Fires a cannon ball    //
    // Return value:              //
    //     None                   //
    ////////////////////////////////
    fireBall()
    {
        // Rotate the spawn location around the base by its current angle
        var new_position = game_Rotate_P1aroundP2_Radians
        (
            this.cannon_ball_spawn_position,
            this.MatterJS_cannon_body.position,
            this.MatterJS_cannon.angle
        );

        var new_cannon_ball = new Game_Cannonball(new_position.x, new_position.y);

        // Add the new ball to the world
        game_core.MatterJS_Composite.add
        (
            game_core.MatterJS_engine.world,
            new_cannon_ball.getBody()
        );

        // Create a new velocity vector
        var new_velocity = game_createVectorFromPoints(this.MatterJS_cannon_body.position, new_position);

        // Create a vector within the matter js framework
        var new_velocity_matterjs_vector = game_core.MatterJS_Vector.create(new_velocity.x, new_velocity.y);

        // Normalize the vector to make it easier to set the speed
        var new_velocity_matterjs_normalized = game_core.MatterJS_Vector.normalise(new_velocity_matterjs_vector);

        // Apply the new vector with the appropriate magnitude
        game_core.MatterJS_Body.setVelocity
        (
            new_cannon_ball.getBody(),
            game_core.MatterJS_Vector.mult(new_velocity_matterjs_normalized, GAME_CANNON__BALL__DEFAULT__LAUNCH_SPEED)
        );

        // Set the fired flag to true
        this.cannon_fired = true;

    } // End of fireBall()

    ////////////////////////////////
    // Game_PlayerCannon.hideBall //
    // Function:                  //
    //     Hides the cannon ball  //
    // Return value:              //
    //     None                   //
    ////////////////////////////////
    hideBall()
    {
        this.MatterJS_cannon_ball.render.visible = false;
    }

    ////////////////////////////////
    // Game_PlayerCannon.showBall //
    // Function:                  //
    //     Shows the cannon ball  //
    // Return value:              //
    //     None                   //
    ////////////////////////////////
    showBall()
    {
        this.MatterJS_cannon_ball.render.visible = true;
    }

    /////////////////////////////////////////
    // Game_PlayerCannon.cannonFired       //
    // Function:                           //
    //     Returns the 'cannon fired' flag //
    // Return value:                       //
    //     Boolean                         //
    /////////////////////////////////////////
    cannonFired()
    {
        return this.cannon_fired;
    } // End of Game_PlayerCannon.cannonFired()

    /////////////////////////////////////////////////
    // Game_PlayerCannon.resetCannonball           //
    // Function:                                   //
    //     Resets the 'cannon fired' flag to false //
    // Return value:                               //
    //     None                                    //
    /////////////////////////////////////////////////
    resetCannonball()
    {
        this.cannon_fired = false;
    } // End of Game_PlayerCannon.resetCannonball()

    ///////////////////////////////////////////////////////////////////////////
    // Game_PlayerCannon.setRenderOptions                                    //
    // Function:                                                             //
    //     Sets the render option data member with the specified value or    //
    //     the defaults if no value is specified                             //
    // Parameters:                                                           //
    //     render_options = [Object] Object that the MatterJS_render_options //
    //                      variable will be set to                          //
    // Return value:                                                         //
    //     None                                                              //
    ///////////////////////////////////////////////////////////////////////////
    setRenderOptions(render_options)
    {
        // Determine if the render_options is a valid object
        if (render_options != null)
        {
            this.MatterJS_render_options = render_options;
        } // End of if (render_options != null)
        else
        {
            // render_options is null

            // Set the render options to default values
            this.MatterJS_render_options = {
                isStatic: GAME_CANNON__DEFAULT__STATIC,
                render: {
                    fillStyle: GAME_CANNON__DEFAULT__FILLSTYLE,
                    strokeStyle: GAME_CANNON__DEFAULT__STROKESTYLE,
                    lineWidth: GAME_CANNON__DEFAULT__LINE_WIDTH
                } // End of render

            }; // End of this.MatterJS_render_options

        } // End of else (of if (render_options != null))

        // Apply render option to each body
        this.applyRenderOptions();

    } // End of setRenderOptions(render_options)

    /////////////////////////////////////////////////////////////
    // Game_PlayerCannon.applyRenderOptions                    //
    // Function:                                               //
    //     Applies MatterJS_render_options to the Body objects //
    // Return value:                                           //
    //     Null                                                //
    /////////////////////////////////////////////////////////////
    applyRenderOptions()
    {
        this.MatterJS_cannon_body.render   = this.MatterJS_render_options;
        this.MatterJS_cannon_barrel.render = this.MatterJS_render_options;
    }

    ///////////////////////////////////////////////////////////
    // Game_PlayerCannon.getBody                             //
    // Function:                                             //
    //     Gets the list of MatterJS bodies from this object //
    // Return value:                                         //
    //     Array<Matter.Body>                                //
    ///////////////////////////////////////////////////////////
    getBody()
    {
        return this.MatterJS_cannon;
    } // End of getBody()

    //////////////////////////////////////////////////////////////////
    // Game_PlayerCannon.collectBodies                              //
    // Function:                                                    //
    //     Puts all the Matter.Body member variables into one array //
    // Return value:                                                //
    //     None                                                     //
    //////////////////////////////////////////////////////////////////
    collectBodies()
    {
        this.MatterJS_cannon = game_core.MatterJS_Body.create({
            parts: [this.MatterJS_cannon_body, this.MatterJS_cannon_barrel, this.MatterJS_cannon_ball],
            render: {
                fillStyle: 'black'
            }
        });
    } // End of collectBodies()

    /////////////////////////////////////////////
    // Game_PlayerCannon.getType               //
    // Function:                               //
    //     Gets the type of object as a string //
    // Return value:                           //
    //     String                              //
    /////////////////////////////////////////////
    getType()
    {
        return GAME_OBJECT_TYPE.OTHER;
    }

} // End of class Game_PlayerCannon