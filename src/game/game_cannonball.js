///////////////////////////////////////////////////////////////
// game_cannon.js                                            //
// This file contains the definition of the Cannonball class //
///////////////////////////////////////////////////////////////
"use strict";

// Default size / render constants
const GAME_CANNONBALL__DEFAULT__FILLSTYLE   = 'gray' ; // [String ] Default color of the cannon
const GAME_CANNONBALL__DEFAULT__STROKESTYLE = 'black'; // [String ] Default color of the cannon outline
const GAME_CANNONBALL__DEFAULT__LINE_WIDTH  = 5      ; // [Number ] Thickness of the cannon outline
const GAME_CANNONBALL__DEFAULT__RADIUS      = 10     ; // [Number ] Size of a cannonball
const GAME_CANNONBALL__DEFAULT__STATIC      = false  ; // [Boolean] Default 'staticness' of an object
const GAME_CANNONBALL__DEFAULT__ELASTICITY  = 0.9    ; // [Number ] How bouncy the balls are

class Game_Cannonball extends Game_PeggleObject
{
    constructor(x, y, r=GAME_CANNONBALL__DEFAULT__RADIUS, is_static=GAME_CANNONBALL__DEFAULT__STATIC)
    {
        super();

        // Set the object's type
        this.iType = GAME_OBJECT_TYPE.BALL;

        // Set the MatterJS render options for this object
        this.render_options = {
            isStatic: is_static,
            restitution: GAME_CANNONBALL__DEFAULT__ELASTICITY, // Bounciness
            friction:                                       0,
            frictionAir:                                    0,
            frictionStatic:                                 0,
            render: {
                visible: true,
                fillStyle: GAME_CANNONBALL__DEFAULT__FILLSTYLE,
                strokeStyle: GAME_CANNONBALL__DEFAULT__STROKESTYLE,
                lineWidth: GAME_CANNONBALL__DEFAULT__LINE_WIDTH
            } // End of render
        };

        // Create the MatterJS object (as a circle)
        this.MatterJS_ball = game_core.MatterJS_Bodies.circle
        (
            x,
            y,
            r,
            this.render_options
        );

        // Link a reference back to the game object from the MatterJS object
        this.MatterJS_ball.game_reference = this;

        // The game level object keeps track of how many are on screen
        game_level.addCannonballToList(this);

    } // End of constructor()

    ///////////////////////////////////////////////////////////////////////
    // Game_Cannonball.setVisible                                        //
    // Function:                                                         //
    //     Returns the position from the MatterJS body of the cannonball //
    // Return value:                                                     //
    //     {x, y}                                                        //
    ///////////////////////////////////////////////////////////////////////
    setVisible(bool_visible)
    {
        // Set the visibility change to the render_options variable
        this.render_options.render.visible = bool_visible;

        // Apply the visibility change to the MatterJS object
        this.applyRenderOptions();

    } // End of Game_Cannonball.setVisible()

    /////////////////////////////////////////////////////////////
    // Game_Cannonball.applyRenderOptions                      //
    // Function:                                               //
    //     Applies MatterJS_render_options to the Body objects //
    // Return value:                                           //
    //     Null                                                //
    /////////////////////////////////////////////////////////////
    applyRenderOptions()
    {
        this.MatterJS_ball.render = this.render_options;
    } // End of Game_Cannonball.applyRenderOptions()

    ////////////////////////////////////////////////
    // Game_Cannonball.killSelf                   //
    // Function:                                  //
    //     Removes object from global object list //
    // Return value:                              //
    //     None                                   //
    ////////////////////////////////////////////////
    killSelf()
    {
        // Remove from global object list
        for (var i = 0; i < game_objects_list.length; i++)
        {
            if (game_objects_list[i] == this)
            {
                game_objects_list.splice(i, 1);
            }
        }

        // Remove it from the world
        game_RemoveBodyFromWorld(this.MatterJS_ball);
    } // End of Game_Cannonball.killSelf()

    ///////////////////////////////////////////////////////////////////////
    // Game_Cannonball.getPosition                                       //
    // Function:                                                         //
    //     Returns the position from the MatterJS body of the cannonball //
    // Return value:                                                     //
    //     {x, y}                                                        //
    ///////////////////////////////////////////////////////////////////////
    getPosition()
    {
        return this.MatterJS_ball.position;
    }

    ////////////////////////////////////////
    // Game_CannonBall.getBody            //
    // Function:                          //
    //     Gets the Matter JS Body object //
    // Return value:                      //
    //     String                         //
    ////////////////////////////////////////
    getBody()
    {
        return this.MatterJS_ball;
    } // End of getBody()

    /////////////////////////////////////////////
    // Game_CannonBall.getType                 //
    // Function:                               //
    //     Gets the type of object as a string //
    // Return value:                           //
    //     String                              //
    /////////////////////////////////////////////
    getType()
    {
        return GAME_OBJECT_TYPE.BALL;
    }

} // End of class Game_Cannonball