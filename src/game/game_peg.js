////////////////////////////////////////////////////////
// game_peg.js                                        //
// This file contains the definition of the Peg class //
////////////////////////////////////////////////////////
"use strict";

// Render constants
const GAME_PEG__DEFAULT__FILLSTYLE        = 'darkblue' ; // [String]
const GAME_PEG__DEFAULT__STROKESTYLE      = 'lightblue'; // [String]
const GAME_PEG__DEFAULT__LINE_WIDTH       = 5          ; // [Number]
const GAME_PEG__DEFAULT__IS_STATIC        = true       ; // [Boolean]

const GAME_PEG__DEFAULT__HIT__FILLSTYLE   = 'cyan'     ; // [String]
const GAME_PEG__DEFAULT__HIT__STROKESTYLE = 'darkblue' ; // [String]

// Physical constants
const GAME_PEG__DEFAULT__PEG_RADIUS       = 10         ; // [Number]

// Image constants
const GAME_PEG__DEFAULT__FILE_EXTENSION   = '.png'     ; // [String]
const GAME_PEG__DEFAULT__IMAGE            = GAME_MEDIA_DIRECTORY + 'blue_peg' + GAME_PEG__DEFAULT__FILE_EXTENSION;
const GAME_PEG__DEFAULT__IMAGE_HIT        = GAME_MEDIA_DIRECTORY + 'blue_peg_hit' + GAME_PEG__DEFAULT__FILE_EXTENSION;

// Sound constants
var GAME_PEG__Current_Pitch             = 0; // [Number] Index to the pitch list
const GAME_PEG__DEFAULT__HIT_SOUND      = GAME_SOUND_DIRECTORY + 'xylophone_';
const GAME_PEG__DEFAULT__HIT_PITCH_LIST = [
    "c4", "d4", "e4", "f4", "g4", "a4", "b4", "c5"
];

class Game_Peg extends Game_PeggleObject
{
    constructor(x, y)
    {
        super();

        // Set the object's type
        this.iType = GAME_OBJECT_TYPE.PEG;

        // Set the rendering configuration
        this.render_options = {
            isStatic: GAME_PEG__DEFAULT__IS_STATIC,
            render: {
                visible    : true,
                fillStyle  : GAME_PEG__DEFAULT__FILLSTYLE,
                strokeStyle: GAME_PEG__DEFAULT__STROKESTYLE,
                lineWidth  : GAME_PEG__DEFAULT__LINE_WIDTH
                //sprite: {
                    //texture: GAME_PEG__DEFAULT__IMAGE,
                    //xScale: 0.04,
                    //yScale: 0.04
                //}
            } // End of render
        };

        // Create the physics object
        this.MatterJS_ball = game_core.MatterJS_Bodies.circle
        (
            x,
            y,
            GAME_PEG__DEFAULT__PEG_RADIUS,
            this.render_options
        );

        // Set a reference to self
        this.MatterJS_ball.game_reference = this;

        // Set the hit flag to false
        this.has_been_hit = false;

        // Texture changed flag
        this.texture_has_changed = false;

    } // End of constructor()

    update()
    {

    } // End of update()

    /////////////////////////////////////////////////
    // Game_Peg.setVisible                         //
    // Function:                                   //
    //     Sets the visibility property of the peg //
    // Return value:                               //
    //     None                                    //
    /////////////////////////////////////////////////
    setVisible(bool_visibility)
    {
        this.render_options.render.visible = bool_visibility;
    } // End of Game_Peg.setVisible()

    /////////////////////////
    // Game_Peg.remove     //
    // Function:           //
    //     Removes the peg //
    // Return value:       //
    //     None            //
    /////////////////////////
    remove()
    {
        // Make the peg invisible
        this.setVisible(false);

        // Remove the Matter JS ball object from the composite
        game_RemoveBodyFromWorld(this.MatterJS_ball);

        // To do:
        // add special effects for peg to disappear
        // ideas:
        //     make peg 'eminate' circles getting bigger and then fade away
        //     add shadow effects for increased visibility

        // Remove the game object from my own bookkeeping
        this.killSelf();
    } // End of Game_Peg.remove()

    ///////////////////////////////////////////////////
    // Game_Peg.hit                                  //
    // Function:                                     //
    //     Changes the texture nad plays a hit noise //
    // Return value:                                 //
    //     None                                      //
    ///////////////////////////////////////////////////
    hit()
    {
        if (!this.has_been_hit)
        {
            // Set the hit flag
            this.has_been_hit = true;

            // Determine if the texture has already changed
            if (false == this.texture_has_changed)
            {
                // Set the texture changed flag to true
                this.texture_has_changed = true;

                // Apply the new texture
                // this.MatterJS_ball.render.sprite.texture = GAME_PEG__DEFAULT__IMAGE_HIT;
                this.setHitColor();

                // Build the sound string
                var peg_sound = GAME_PEG__DEFAULT__HIT_SOUND +
                                GAME_PEG__DEFAULT__HIT_PITCH_LIST[GAME_PEG__Current_Pitch] +
                                SOUND_DEFAULT_FILE_EXTENSION;

                // Play the hit sound
                createjs.Sound.play(peg_sound);

                // Increase the 'hit pitch list' array index
                GAME_PEG__Current_Pitch++;

                // Keep it within bounds of the array
                if (GAME_PEG__Current_Pitch >= GAME_PEG__DEFAULT__HIT_PITCH_LIST.length)
                {
                    GAME_PEG__Current_Pitch--;
                }

            } // End of if (false == this.texture_has_changed)

        } // End of if (!this.has_been_hit)

    } // End of hit()

    ////////////////////////////////////////////////////////
    // Game_Peg.setHitColor                               //
    // Function:                                          //
    //     Sets the color of the peg when it has been hit //
    // Return value:                                      //
    //     None                                           //
    ////////////////////////////////////////////////////////
    setHitColor()
    {
        // Change the color of the hit peg
        // render_options does nothing unless it's applied to the Matter JS object
        this.MatterJS_ball.render.fillStyle   = GAME_PEG__DEFAULT__HIT__FILLSTYLE;
        this.MatterJS_ball.render.strokeStyle = GAME_PEG__DEFAULT__HIT__STROKESTYLE;

        // Reflect these changes back to the Matter JS object
        //this.applyRenderSettings();

    } // End of Game_Peg.setHitColor()

    ///////////////////////////////////////////////////////////
    // Game_Peg.applyRenderSettings                          //
    // Function:                                             //
    //     Applies the render settings to the Matter JS body //
    // Return value:                                         //
    //     None                                              //
    ///////////////////////////////////////////////////////////
    applyRenderSettings()
    {
        this.getBody().render = this.render_options;
    }

    /////////////////////////////////////////////////////////////
    // Game_Peg.getBody                                        //
    // Function:                                               //
    //     Gets the Matter JS Body component of the peg object //
    // Return value:                                           //
    //     MatterJS Body                                       //
    /////////////////////////////////////////////////////////////
    getBody()
    {
        return this.MatterJS_ball;
    } // End of getBody()

} // End of class Peg