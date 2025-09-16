/////////////////////////////////////
// ui_button.js                    //
//     Component for button events //
/////////////////////////////////////
"use strict";

const UI_BUTTON__CLICK_ACTION__DOWN = 0; // [Number] Determines when the action takes place
const UI_BUTTON__CLICK_ACTION__UP   = 1; // [Number] Determines when the action takes place

const UI_BUTTON__CLICK_ACTION__DEFAULT = UI_BUTTON__CLICK_ACTION__UP; // [Number] Default click action

class UI_Button extends UI_Component
{
    constructor(text, x, y, w, h,
                imgobj                  = null,
                text_color              = ui_default_text_color,
                button_background_color = ui_default_background_color,
                font                    = ui_default_font,
                fontsize                = ui_default_fontsize)
    {
        super();

        if (imgobj != null)
        {
            this.img = imgobj;
        }

        this.x                          = x;
        this.y                          = y;
        this.width                      = w;
        this.height                     = h;
        this.button_background_color    = button_background_color;
        this.text_label                 = new UI_Label
        (
                  text,             // text
                     x,          y, // x,y
            w - 2 * 20, h - 2 * 20, // width, height (putting 20px padding on the outsides of the label)
                  font,   fontsize,
            text_color, button_background_color
        );
        this.text_label.text_alignment  = "center";
        this.bClicked                   = false;
        this.click_action               = UI_BUTTON__CLICK_ACTION__DEFAULT;
    }

    /////////////////////////////////////////////////////////
    //                        draw                         //
    // Function:                                           //
    //     Invert the color of the button if it is clicked //
    //     Fill in the button background, Draw the text    //
    // Return value:                                       //
    //     None                                            //
    /////////////////////////////////////////////////////////
    draw(xoffset=0, yoffset=0)
    {
        var button_background_color = this.button_background_color;
        var text_color              = this.text_label.text_color;
        var old_text_color          = this.text_label.text_color;

        // Determine if the button is clicked, and does not have a background
        if (this.bClicked && null == this.img)
        {
            button_background_color = colorNameToHex(this.button_background_color);
            text_color              = colorNameToHex(this.text_label.text_color);

            button_background_color = game_invertColor(button_background_color);
            text_color              = game_invertColor(text_color);
        }

        // Draw the background
        this.drawBackground(xoffset, yoffset);

        // This is kind of spaghetti, I shouldn't have to set the color manually here
        this.text_label.text_color = text_color;
        this.text_label.draw
        (
            xoffset + this.width  / 2,      // text offset x
            yoffset + this.height / 2 + 10  // text offset y
        );

        // Preserving the original text color
        // There has to be a less spaghetti way of doing this
        this.text_label.text_color = old_text_color;
    }

    //////////////////////////////////////////////////////////////////
    // UI_Button.drawBackground                                     //
    // Function:                                                    //
    //     Draws the background whether its an image or solid color //
    // Return value:                                                //
    //     None                                                     //
    //////////////////////////////////////////////////////////////////
    drawBackground(xoffset=0, yoffset=0)
    {
        if (this.img != null)
        {
            ui_drawImage
            (
                this.img,         // image_object
                this.x + xoffset, // src_x
                this.y + yoffset, // src_y
                this.width,       // src_width
                this.height       // src_height
            );
        }
        else
        {
            ui_fillBox
            (
                this.x + xoffset,
                this.y + yoffset,
                this.width,
                this.height,
                button_background_color
            );
        }

    } // End of UI_Button.drawBackground()

    ///////////////////////////////////////////////////////
    // UI_Button.getText                                 //
    // Function:                                         //
    //     Returns the text from the button's text label //
    // Return value:                                     //
    //     String                                        //
    ///////////////////////////////////////////////////////
    getText()
    {
        return this.text_label.text;
    }

    //////////////////////////////////////////////////////////////////////////////
    //                              update                                      //
    // Function:                                                                //
    //     I have a serious design flaw here.                                   //
    //     This is supposed to be the simple update function for the UI_Button. //
    //     But it is only called from the scrollbar component.                  //
    //     I did decide that components are responsible for their children.     //
    //     but I don't want to make special parameters whether something's in   //
    //     a scroll component or maybe another exceptional scenario.            //
    //                                                                          //
    //     Currently, the update function is expecting to be passed in offsets  //
    //     as if it were inside another component (which it usually should be). //
    //                                                                          //
    // Return value:                                                            //
    //     None                                                                 //
    //////////////////////////////////////////////////////////////////////////////
    update()
    {
        // Initialize button action flags
        var click_action_triggered_down = false;
        var click_action_triggered_up   = false;

        // Determine if the cursor is hovering over the button
        if (ui_checkPointCollision(this, mousepos))
        {
            if (mdownleft)
            {
                // First instance of mouse down (legacy variable, to be removed eventually)
                this.bClicked = true;

                // Set the 'mouse down' trigger to true
                click_action_triggered_down = true;
            } // End of if (mdownleft)
            else
            {
                // The button is not clicked or is no longer being clicked
                this.bClicked = false;

                // First frame of button release
                if (mdownleft != mlastdownleft)
                {
                    // Set the 'mouse up' trigger to true
                    click_action_triggered_up = true;
                }

            } // End of else (of if (mdownleft))

        } // End of if (ui_checkPointCollision(this, mousepos))

        // Determine which type of click action calls the click function
        switch (this.click_action)
        {
            case UI_BUTTON__CLICK_ACTION__DOWN:
            {
                if (click_action_triggered_down)
                {
                    this.onClick();
                }

                break;
            }

            case UI_BUTTON__CLICK_ACTION__UP:
            {
                if (click_action_triggered_up)
                {
                    this.onClick();
                }
                break;
            }

            default:
            {
                console.log("Unknown click action: " + this.click_action);
                break;
            }

        } // End of switch (this.click_action)

    } // End of UI_Button.update()

    onClick()
    {
        // this should be defined where the instance is defined
    }

    // Resets the 'bClicked' flag for this button, in case the ui update function can no longer get called to update the true state of this component
    release()
    {
        this.bClicked = false;
    }

} // End of class UI_Button