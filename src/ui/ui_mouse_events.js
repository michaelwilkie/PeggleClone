////////////////////////////////////////////////////////////////
// ui_mouse_events.js                                         //
//     Contains the functions used for mouse interaction with //
//     the game canvas.                                       //
////////////////////////////////////////////////////////////////
"use strict";

var ui_mouse_events_previous_new_x = 0;
var ui_mouse_events_previous_new_y = 0;

var MOUSE_CLICK_ENUM = {
    LEFT  : 1,
    MIDDLE: 2,
    RIGHT : 3
};

// Mouse position
// Will be used for menus
var mousepos            = {x: 0, y: 0};
var mousestartpos       = {x: 0, y: 0};

var mousedif            = {x: 0, y: 0};
var mousedragbox        = {x: 0, y: 0, width: 0, height: 0};

var mouseselectedentity = null; // for drag and drop

var mdownleft           = false;
var mdownright          = false;
var mlastdownleft       = false;
var mlastdownright      = false;
var mwheel              = false;
var mwheelup            = false;
var mwheeldown          = false;
var mlastwheel          = false;
var mlastwheelup        = false;
var mlastwheeldown      = false;
var MOUSE_DEBUG_MODE    = false;

var touchpos            = {x: 0, y: 0};
var touchdown           = false;
var touchdownlast       = false;

////////////////////////////////////////////////////////
//                  getMousePos                       //
// Function:                                          //
//     Called by an event handler that passes it the  //
//     event object and returns the relative position //
//     of the cursor to the canvas window.            //
// Return value:                                      //
//     Object with the properties:                    //
//         x: Number, y: Number                       //
////////////////////////////////////////////////////////
function getMousePos(e) 
{
    var rect = ui_canvas.getBoundingClientRect();
    return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
    };
}

function ui_mouse_wheel(event)
{
    mwheel = true;
    if (event.deltaY < 0) { mwheeldown = false; mwheelup = true ; }
    else                  { mwheeldown = true ; mwheelup = false; }
}

function ui_mouse_down(event)
{
    console.log('clickity clockity');

    switch(event.which)
    {
        case MOUSE_CLICK_ENUM.LEFT:
        {
            mdownleft = true;
            console.log("leftity clickity");
            break;
        }
        case MOUSE_CLICK_ENUM.MIDDLE:
        {
            // No functionality for middle click yet
            break;
        }
        case MOUSE_CLICK_ENUM.RIGHT:
        {
            mdownright = true;
            console.log("rightity clockity");
            break;
        }
    }

    mousestartpos = getMousePos(event);
    mousepos = mousestartpos;

} // end of ui_mouse_down(event)

function ui_mouse_move(event)
{
    mousepos = getMousePos(event);

} // end of ui_mouse_move(event)

/////////////////////////////////
// ui_mouse_up                 //
// Function:                   //
//     Handles mouse up events //
// Return value:               //
/////////////////////////////////
function ui_mouse_up(event)
{
    switch(event.which)
    {
        case MOUSE_CLICK_ENUM.LEFT  : { mdownleft = false;  break; } // left   click
        case MOUSE_CLICK_ENUM.MIDDLE: {                     break; } // middle click
        case MOUSE_CLICK_ENUM.RIGHT : { mdownright = false; break; } // right  click
    } // End of switch(event.which)

    mousepos = getMousePos(event);
} // End of ui_mouse_up(event)

/////////////////////////////////////////////////////
// getTouchPos                                     //
// Function:                                       //
//     Returns the touch position of a touch event //
// Return value:                                   //
//     Object {x[Number], y[Number]}               //
/////////////////////////////////////////////////////
function setTouchPos(event)
{
    touchpos = {
        x: event.targetTouches[0].pageX,
        y: event.targetTouches[0].pageY
    };

} // End of getTouchPos(event)

///////////////////////////////////
// ui_touchmove                  //
// Function:                     //
//     Handles touch move events //
// Return value:                 //
//     None                      //
///////////////////////////////////
function ui_touchmove(event)
{
    setTouchPos(event);
} // End of ui_touchmove(event)

////////////////////////////////////
// ui_touchstart                  //
// Function:                      //
//     Handles touch start events //
// Return value:                  //
////////////////////////////////////
function ui_touchstart(event)
{
    touchdown = true;
    setTouchPos(event);
} // End of ui_touchstart(event)

//////////////////////////////////
// ui_touchend                  //
// Function:                    //
//     Handles touch end events //
// Return value:                //
//     None                     //
//////////////////////////////////
function ui_touchend(event)
{
    touchdown = false;
    setTouchPos(event);
} // End of ui_touchend(event)