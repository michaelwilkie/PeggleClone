////////////////////////////////////////////////////////
// ui_func.js                                         //
//     Functions for interacting with the UI that the //
//     UI classes will use.                           //
////////////////////////////////////////////////////////
"use strict";

/////////////////////////////////////////////////////////
//                        ui                           //
// Function:                                           //
//     Main loop that draws all the canvas elements.   //
//     It is called repeatedly from CanvasPlatformer() //
//     in the initialize.js file.                      //
// Return value:                                       //
//     none                                            //
/////////////////////////////////////////////////////////
function ui()
{
    for (var i = 0; i < ui_component_list.length; i++)
    {
        ui_component_list[i].draw();
        ui_component_list[i].update();
    }

    mlastdownleft   = mdownleft; // putting this here in case I have the game paused so I can still register 'press' vs 'unpress' mouse events
    mlastdownright  = mdownright;
    mlastwheel      = mwheel;
    mlastwheeldown  = mwheeldown;
    mlastwheelup    = mwheelup;

    touchdownlast   = touchdown;

    // These lack a corresponding 'stop wheel' like how mouse has a 'mouseup' to signify user has stopped pressing mouse
    // so I am setting them to be false here
    mwheel          = false;
    mwheeldown      = false;
    mwheelup        = false;
}

////////////////////////////////////////////////////////////
//                       getFont                          //
// Function:                                              //
//     Formats the given parameters in the following way: //
//         "XXpx WWWWW"                                   //
//     Where XX is a number representing font size        //
//     and WWWW is text representing font style           //
// Return value:                                          //
//     string                                             //
////////////////////////////////////////////////////////////
function ui_getFont(font, fontsize)
{
    var base_10 = 10;
    return fontsize.toString(base_10) + "px" + " " + font;
}

////////////////////////////////////////////////////////////////
//                      prepareContext                        //
// Function:                                                  //
//     Replaces the default UI variables with the parameters. //
// Return value:                                              //
//     none                                                   //
////////////////////////////////////////////////////////////////
function ui_prepareContext(font, fontsize, text_color, background_color)
{
    ui_font             = font            ;
    ui_fontsize         = fontsize        ;
    ui_text_color       = text_color      ;
    ui_background_color = background_color;

    return;
}

////////////////////////////////////////////////////////////////////////
// ui_generateTextStyleContext                                        //
// Function:                                                          //
//     Generates a usable style string for drawing text to the canvas //
// Return value:                                                      //
//     String                                                         //
////////////////////////////////////////////////////////////////////////
function ui_generateTextStyleContext(font, fontsize, color)
{
    var str_result = '';

    // Need to have a font to have a style
    if (font != null)
    {
        // Need a fontsize
        if (fontsize != null)
        {
            str_result += font + ' ' + fontsize + 'px';

            // color is optional
            if (color != null)
            {
                str_result += ' ' + color;
            }
        }
    }
    
    return str_result;
} // End of ui_generateTextStyleContext()

/////////////////////////////////////////
//              drawLine               //
// Function:                           //
//     Draws a line between two points //
// Return value:                       //
//     none                            //
/////////////////////////////////////////
function ui_drawLine(srcx, srcy, dstx, dsty, line_style, line_width=2)
{
    var old_width       = ui_ctx.lineWidth;
    var old_style       = ui_ctx.strokeStyle;

    ui_ctx.strokeStyle  = style;
    ui_ctx.lineWidth    = line_width;

    ui_ctx.beginPath();
    ui_ctx.moveTo(srcx, srcy);
    ui_ctx.lineTo(dstx, dsty);
    ui_ctx.stroke();

    ui_ctx.lineWidth    = old_width;
    ui_ctx.strokeStyle  = old_style;

    return;
}

///////////////////////////////////////////
// ui_drawImage                          //
// Function:                             //
//     Draws an image onto the UI canvas //
// Return value:                         //
//     None                              //
///////////////////////////////////////////
function ui_drawImage(image_object, src_x, src_y, src_width, src_height, dst_x, dst_y, dst_width, dst_height)
{
    ui_ctx.drawImage
    (
        image_object, // image
        src_x,        // srcx
        src_y,        // srcy
        src_width,    // srcWidth
        src_height    // srcHeight
        //dst_x,        // dstx
        //dst_y,        // dsty
        //dst_width,    // dstWidth
        //dst_height    // dstHeight
    );
}

///////////////////////////////////////////////////////////////////////
//                           setFillColor                            //
// Function:                                                         //
//     Updates the ui_ctx with a new fill style specified by 'color' //
// Return value:                                                     //
//     none                                                          //
///////////////////////////////////////////////////////////////////////
function ui_setFillColor(color)
{
    ui_ctx.fillStyle = color;

    return;
}

//////////////////////////////////////////////////////////////////////////////////////////
//                                     drawText                                         //
// Function:                                                                            //
//     Draws text at an absolute position (not relative position like in game objects). //
// Return value:                                                                        //
//     none                                                                             //
//////////////////////////////////////////////////////////////////////////////////////////
function ui_drawText(text, x, y, color, alignment="center", font, fontsize)
{
    ui_ctx.font         = ui_getFont(font, fontsize);
    ui_ctx.fillStyle    = color;
    ui_ctx.textAlign    = alignment;
    ui_ctx.fillText(text, x, y);

    return;
}

///////////////////////////////////////////////////////////////////////
//                             drawBox                               //
// Function:                                                         //
//     Draws a box with a specified position, dimensions, and style. //
// Return value:                                                     //
//     none                                                          //
///////////////////////////////////////////////////////////////////////
function ui_drawBox(x, y, w, h, style, line_width=2)
{
    var old_width       = ui_ctx.lineWidth;
    var old_style       = ui_ctx.strokeStyle;
    ui_ctx.strokeStyle  = style;
    ui_ctx.lineWidth    = line_width;

    ui_ctx.beginPath();
    ui_ctx.rect(x, y, w, h);    
    ui_ctx.stroke();

    ui_ctx.lineWidth    = old_width;
    ui_ctx.strokeStyle  = old_style;

    return;
}

////////////////////////////////////////////////////////////////////
//                       invertedClearRect                        //
// Function:                                                      //
//     Clears everything outside of a given rectangle.            //
//     +---------------------------------+                        //
//     |                1                |                        //
//     |                                 |                        //
//     |------#============#-------------|                        //
//     |   3  || rectangle||      4      |                        //
//     |      ||          ||             |                        //
//     |------#============#-------------|                        //
//     |                                 |                        //
//     |                                 |                        //
//     |                2                |                        //
//     |                                 |                        //
//     |                                 |                        //
//     +---------------------------------+                        //
//                                                                //
// Box 1 is only disqualified if rect.y <= 0                      //
// Box 2 is only disqualified if rect.y + rect.h >= SCREEN_HEIGHT //
// Box 3 is only disqualified if rect.x <= 0                      //
// Box 4 is only disqualified if rect.x + rect.w >= SCREEN_WIDTH  //
//     Parts 1, 2, 3, 4 will be cleared                           //
// Return value:                                                  //
//     none                                                       //
////////////////////////////////////////////////////////////////////
function ui_invertedClearRect(x, y, w, h)
{
    var rect1 = {x: 0    , y: 0    , w: SCREEN_WIDTH          , h: y                       };
    var rect2 = {x: 0    , y: y + h, w: SCREEN_WIDTH          , h: SCREEN_HEIGHT - (y + h) };
    var rect3 = {x: 0    , y: y    , w: x                     , h: h                       };
    var rect4 = {x: x + w, y: y    , w: SCREEN_WIDTH - (x + w), h: h                       };

    if (y > 0)                  { ui_ctx.clearRect(rect1.x, rect1.y, rect1.w, rect1.h); }
    if (y + h < SCREEN_HEIGHT)  { ui_ctx.clearRect(rect2.x, rect2.y, rect2.w, rect2.h); }
    if (x > 0)                  { ui_ctx.clearRect(rect3.x, rect3.y, rect3.w, rect3.h); }
    if (x + w < SCREEN_WIDTH )  { ui_ctx.clearRect(rect4.x, rect4.y, rect4.w, rect4.h); }

    return;
}

///////////////////////////////////////////////////////////////////////////////////////
//                                   fillBox                                         //
// Function:                                                                         //
//     Fills the contents of a box with a specified position, dimensions, and style. //
// Return value:                                                                     //
//     none                                                                          //
///////////////////////////////////////////////////////////////////////////////////////
function ui_fillBox(x, y, w, h, style)
{
    var old_style = ui_ctx.fillStyle;

    ui_ctx.fillStyle = style;
    ui_ctx.fillRect(x, y, w, h);

    ui_ctx.fillStyle = old_style;

    return;
}

////////////////////////////////////////////////
// ui_checkPointCollision                     //
// Function:                                  //
//     Returns a boolean value whether or not //
//     a point is within a rectangle.         //
//                                            //
//     Returns false if either parameter is   //
//     null.                                  //
//                                            //
//     Throws exception if either parameters  //
//     are missing x,y,w or h properties      //
// Return value:                              //
//     boolean                                //
////////////////////////////////////////////////
function ui_checkPointCollision(rectangle, point)
{
    if (rectangle == null) return false;
    if (point     == null) return false;

    if (rectangle.x == null || rectangle.y == null) 
    {
        console.log(rectangle + " missing x or y property");
        return false;
    }
    if (point.x == null || point.y == null) 
    {
        console.log(point     + " missing x or y property");
        return false;
    }

    if (rectangle.width == null || rectangle.height == null)
    {
        console.log(rectangle + " missing width or height property")
        return false;
    }

    return point.x > rectangle.x && point.x < rectangle.x + rectangle.width
        && point.y > rectangle.y && point.y < rectangle.y + rectangle.height;
} // End of ui_checkPointCollision()

//////////////////////////////////////////////
// ui_StartButtonHandler                    //
// Function:                                //
//     Transitions to the level select menu //
// Return value:                            //
//     None                                 //
//////////////////////////////////////////////
function ui_StartButtonHandler()
{
    ui_MenuButtonClicked(ui_main_menu.menu_main, ui_main_menu.menu_start)
} // End of ui_StartButtonHandler()

//////////////////////////////////////////////
// ui_MenuButtonClicked                     //
// Function:                                //
//     Handler for menu button click events //
// Return value:                            //
//     None                                 //
//////////////////////////////////////////////
function ui_MenuButtonClicked(old_component, new_component)
{
    // Hide the old menu
    old_component.bDrawable = false;

    // Show the new one
    new_component.bDrawable = true;
} // End of ui_MenuButtonClicked()