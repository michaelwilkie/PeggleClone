////////////////////////////////////////////////////////////////
// game_func.js                                               //
// Contains the main game loop and utility functions it needs //
////////////////////////////////////////////////////////////////
"use strict";

// Main game function
function game()
{
    game_core.time.tick();
    game_state_machine__run();
} // End of game()

/////////////////////////////////////////////////////
//              game_HandleKeyboard                //
// Function:                                       //
//     Handles the keyboard inputs in one function //
// Return function:                                //
//     None                                        //
/////////////////////////////////////////////////////
function game_HandleKeyboard()
{
    game_core.keyhandler.updateLastKeypress();
} // End of game_HandleKeyboard()

/////////////////////////////////////////////
//               game_draw                 //
// Function:                               //
//     Draws everything you need to draw   //
// Return value:                           //
//     None                                //
/////////////////////////////////////////////
function game_draw()
{
    // All of the drawing is currently being taken care of by MatterJS' renderer
}

/////////////////////////////////////////////
// game_drawImage                          //
// Function:                               //
//     Draws an image onto the game canvas //
// Return value:                           //
//     None                                //
/////////////////////////////////////////////
function game_drawImage(image_object, src_x, src_y, src_width, src_height, dst_x, dst_y, dst_width, dst_height)
{
    game_ctx.drawImage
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
} // End of game_drawImage()

///////////////////////////////////
// game_loadLevelFile            //
// Function:                     //
//     Loads the level json file //
// Return value:                 //
//     None                      //
///////////////////////////////////
function game_loadLevelFile(file_path)
{
    // Set the started loading flag for the level
    game_level.started_loading = true;

    $.ajax
    ({
        url     : file_path,
        dataType: "text",
        success : game_loadLevel
    });
} // End of game_loadLevelFile()

//////////////////////////////////////////////////////////////////////////////////////////
// game_loadLevel                                                                       //
// Function:                                                                            //
//     Grabs the json extracted from the .json file and passes it to the level instance //
// Return value:                                                                        //
//     None                                                                             //
//////////////////////////////////////////////////////////////////////////////////////////
function game_loadLevel(level_json)
{
    // Load the json into the level object
    game_level.loadLevel(JSON.parse(level_json));

    ///////////////////////////////////////////////////////////////////
    // 1. Remove objects that are supposed to be on top of the background

    // Remove the player cannon from the world
    game_RemoveBodyFromWorld(game_player_cannon.getBody());

    // Remove the bucket from the world
    game_RemoveBodyFromWorld(game_bucket.getBody());

    ///////////////////////////////////////////////////////////////////
    // 2. Add objects that are supposed to be on top of the background

    // Readd the player so it is drawn in front of everything else
    game_AddBodyToWorld(game_player_cannon.getBody());

    // Readd the bucket so it is drawn in front of everything else
    game_AddBodyToWorld(game_bucket.getBody());

    // Signal that level loading is finished

} // End of game_loadLevel(level_json)

///////////////////////////////////////////////////////////////////////////////////
// game_CollisionEvents                                                          //
// Function:                                                                     //
//     Handles objects on collision events, not relating to collision resolution //
// Return value:                                                                 //
//     None                                                                      //
///////////////////////////////////////////////////////////////////////////////////
function game_CollisionEvents(event)
{
    var pairs = event.pairs;

    for (var i = 0; i < pairs.length; i++)
    {
        var pair = pairs[i];

        if      (pair.bodyA.game_reference != null) { pair.bodyA.game_reference.hit(pair.bodyB.game_reference); console.log("Object collision: " + pair.bodyA.game_reference.getType());}
        else if (pair.bodyB.game_reference != null) { pair.bodyB.game_reference.hit(pair.bodyA.game_reference); console.log("Object collision: " + pair.bodyB.game_reference.getType());}

    } // End of for (var i = 0; i < pairs.length; i++)

} // End of game_CollisionEvents()

///////////////////////////////////////////////////
// game_AddPegs                                  //
// Function:                                     //
//     Adds pegs to the level from the json file //
// Return value:                                 //
//     None                                      //
///////////////////////////////////////////////////
function game_AddPegs(json_peg_list)
{
    // Create a list of new peg objects
    var pegs_list = [];
    for (var i = 0; i < json_peg_list.length; i++)
    {
        var peg = json_peg_list[i];
        pegs_list.push(new Game_Peg(peg.x, peg.y));
    }

    // Get the MatterJS Body components from these new peg objects nad put them into a list
    var bodies_list = [];
    for (var i = 0; i < pegs_list.length; i++)
    {
        bodies_list.push(pegs_list[i].getBody());
    }

    // Pass this MatterJS Body list to be added to the world
    game_AddBodiesToWorld(bodies_list);

} // End of game_AddPegs(json_peg_list)

/////////////////////////////////////////////////////////
// game_AddBodiesToWorld                               //
// Function:                                           //
//     Adds list of MatterJS Body objects to the scene //
// Return value:                                       //
//     None                                            //
/////////////////////////////////////////////////////////
function game_AddBodiesToWorld(bodies_list)
{
    for (var i = 0; i < bodies_list.length; i++)
    {
        game_AddBodyToWorld(bodies_list[i]);
    }
} // End of game_AddBodiesToWorld(bodies_list)

///////////////////////////////////////////////////
// game_AddBodyToWorld                           //
// Function:                                     //
//     Adds a MatterJS Body objects to the world //
// Return value:                                 //
//     None                                      //
///////////////////////////////////////////////////
function game_AddBodyToWorld(body_object)
{
    // Add the new body to the world
    game_core.MatterJS_Composite.add(game_core.MatterJS_engine.world, body_object);
} // End of game_AddBodyToWorld

///////////////////////////////////////
// game_RemoveBodyFromWorld          //
// Function:                         //
//     Removes a body from the world //
// Return value:                     //
//     None                          //
///////////////////////////////////////
function game_RemoveBodyFromWorld(body_object)
{
    // Add the new body to the world
    game_core.MatterJS_Composite.remove(game_core.MatterJS_engine.world, body_object);
} // End of game_RemoveBodyFromWorld

/////////////////////////////////////////////////////////////////////////////////
// game_GetAllHitPegs                                                          //
// Function:                                                                   //
//     Gets all the pegs that have been hit from the global list into an array //
// Return value:                                                               //
//     Array<Game_Peg>                                                         //
/////////////////////////////////////////////////////////////////////////////////
function game_GetAllHitPegs()
{
    var peg_list = [];

    // Loop through global object list
    for (var i = 0; i < game_objects_list.length; i++)
    {
        // Determine if the object in the list is a peg
        if (GAME_OBJECT_TYPE.PEG == game_objects_list[i].getType())
        {
            // Grab an easy to use reference
            var peg = game_objects_list[i];

            // Determine if this peg has been hit
            if (peg.has_been_hit)
            {
                // Add it to the list
                peg_list.push(game_objects_list[i]);
            } // End of if (peg.has_been_hit)

        } // End of if (GAME_OBJECT_TYPE.PEG == game_objects_list[i].GetType())

    } // End of for (var i = 0; i < game_objects_list.length; i++)

    return peg_list;

} // End of game_GetAllHitPegs()

/////////////////////////////////////////////////////////////////////////////////
// game_CountAllPegs                                                           //
// Function:                                                                   //
//     Gets all the pegs that have been hit from the global list into an array //
// Return value:                                                               //
//     Number                                                                  //
/////////////////////////////////////////////////////////////////////////////////
function game_CountAllPegs()
{
    var peg_count = 0;

    // Loop through global object list
    for (var i = 0; i < game_objects_list.length; i++)
    {
        // Determine if the object in the list is a peg
        if (GAME_OBJECT_TYPE.PEG == game_objects_list[i].getType())
        {
            peg_count++;
        } // End of if (GAME_OBJECT_TYPE.PEG == game_objects_list[i].GetType())

    } // End of for (var i = 0; i < game_objects_list.length; i++)

    return peg_count;

} // End of game_GetAllHitPegs()

///////////////////////////////////////////////////////////
//                      game_update                      //
// Function:                                             //
//     Everything you need updated should be done here   //
// Return value:                                         //
//     None                                              //
///////////////////////////////////////////////////////////
function game_update()
{
    game_player_cannon.update();
}

////////////////////////////////////////////////////////
// game_normalizeVector                               //
// Function:                                          //
//     Normalizes the vector (square root(x^2 + y^2)) //
// Return value:                                      //
//     Object {x, y}                                  //
////////////////////////////////////////////////////////
function game_normalizeVector(p_vector)
{
    var p_vector_length = Math.sqrt(p_vector.x * p_vector.x + p_vector.y * p_vector.y);
    return {
        x: p_vector.x / p_vector_length,
        y: p_vector.y / p_vector_length
    };
}

//////////////////////////////////////////
// game_createVectorFromPoints          //
// Function:                            //
//     Creates a vector from two points //
// Return value:                        //
//     Object {x, y}                    //
//////////////////////////////////////////
function game_createVectorFromPoints(p1, p2)
{
    return {
        x: p2.x - p1.x,
        y: p2.y - p1.y
    };
}

//////////////////////////////////////
// game_applyScalarToVector         //
// Function:                        //
//     Applies a scalar to a vector //
// Return value:                    //
//     Object {x, y}                //
//////////////////////////////////////
function game_applyScalarToVector(p_vector, p_scalar)
{
    return {
        x: p_vector.x * p_scalar,
        y: p_vector.y * p_scalar
    };
}

//////////////////////////////////////////////////////////
//                      game_approach                   //
// Function:                                            //
//     A basic linear interpolation function.           //
//     Approaches flgoal in fldelta steps.              //
//     If flcurrent is within +- fldelta of the flgoal, //
//     then the flgoal is returned                      //
//     else it approaches flgoal another step.          //
// Return value:                                        //
//     Float                                            //
// Source:                                              //
// This function was on youtube, but I don't remember   //
// the title.                                           //
//////////////////////////////////////////////////////////
function game_approach(flgoal, flcurrent, fldelta)
{
	var fldifference = flgoal - flcurrent;

	if (fldifference >  fldelta) return flcurrent + fldelta;
	if (fldifference < -fldelta) return flcurrent - fldelta;

	return flgoal;
}

//////////////////////////////////////////////////
//                  game_clamp                  //
// Function:                                    //
//     Keeps curr within the number segment:    //
//     [-clmp, clmp]                            //
// Return value:                                //
//     Number                                   //
//////////////////////////////////////////////////
function game_clamp(clmp, curr)
{
    return Math.min(Math.max(curr, -1 * clmp), clmp);
}

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//                                         game_Rotate_P1aroundP2_Degrees                                            //
// Rotates point 'p' around point 'q' by 'angle' degrees.                                                            //
//                                                                                                                   //
// Return value                                                                                                      //
//     Point                                                                                                         //
//                                                                                                                   //
// Source                                                                                                            //
// https://www.gamefromscratch.com/post/2012/11/24/GameDev-math-recipes-Rotating-one-point-around-another-point.aspx //
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function game_Rotate_P1aroundP2_Degrees(p1, p2, angle)
{
    angle *= (Math.PI/180); 

    var rotated_x = Math.cos(angle) * (p1.x - p2.x) - Math.sin(angle) * (p1.y - p2.y) + p2.x;
    var rotated_y = Math.sin(angle) * (p1.x - p2.x) + Math.cos(angle) * (p1.y - p2.y) + p2.y;

    return {x: rotated_x, y: rotated_y};
}

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//                                         game_Rotate_P1aroundP2_Radians                                            //
// Rotates point 'p' around point 'q' by 'angle' radians.                                                            //
//                                                                                                                   //
// Return value                                                                                                      //
//     Point                                                                                                         //
//                                                                                                                   //
// Source                                                                                                            //
// https://www.gamefromscratch.com/post/2012/11/24/GameDev-math-recipes-Rotating-one-point-around-another-point.aspx //
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function game_Rotate_P1aroundP2_Radians(p1, p2, angle)
{
    var rotated_x = Math.cos(angle) * (p1.x - p2.x) - Math.sin(angle) * (p1.y - p2.y) + p2.x;
    var rotated_y = Math.sin(angle) * (p1.x - p2.x) + Math.cos(angle) * (p1.y - p2.y) + p2.y;

    return {x: rotated_x, y: rotated_y};
}

////////////////////////////////////////////////////////////////////////////
// game_invertColor                                                       //
// Function:                                                              //
//     Converts a color to its opposite. If bw is true, then it will turn //
//     the color to be black or white.                                    //
// Return value:                                                          //
//     string                                                             //
// Source:                                                                ////////////////////////////////////////
// https://stackoverflow.com/questions/35969656/how-can-i-generate-the-opposite-color-according-to-current-color//
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function game_invertColor(hex, bw) 
{
    if (hex.indexOf('#') === 0) 
    {
        hex = hex.slice(1);
    }
    // convert 3-digit hex to 6-digits.
    if (hex.length === 3) 
    {
        hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
    }
    if (hex.length !== 6) 
    {
        throw new Error('Invalid HEX color.');
    }
    var r = parseInt(hex.slice(0, 2), 16),
        g = parseInt(hex.slice(2, 4), 16),
        b = parseInt(hex.slice(4, 6), 16);
    if (bw) 
    {
        // http://stackoverflow.com/a/3943023/112731
        return (r * 0.299 + g * 0.587 + b * 0.114) > 186
            ? '#000000'
            : '#FFFFFF';
    }
    // invert color components
    r = (255 - r).toString(16);
    g = (255 - g).toString(16);
    b = (255 - b).toString(16);
    // pad each with zeros and return
    return "#" + padZero(r) + padZero(g) + padZero(b);
}
function padZero(str, len) 
{
    len = len || 2;
    var zeros = new Array(len).join('0');
    return (zeros + str).slice(-len);
}

////////////////////////////////////////////////////////////
//                    colorNameToHex                      //
// Function:                                              //
//     Uses the color parameter to index the colors table //
//     to return a hex string of a color.                 //
// Return value:                                          //
//     string                                             //
////////////////////////////////////////////////////////////
function colorNameToHex(color)
{
    if (typeof colors[color.toLowerCase()] != 'undefined')
    {
        return colors[color.toLowerCase()];
    }

    return null;
}

//////////////////////////////////////////
//            game_copyVector           //
// Function:                            //
//     Creates a deep copy of a vector  //
// Return value:                        //
//     Object {x, y}                    //
//////////////////////////////////////////
function game_copyVector(vect)
{
    return {x: vect.x, y: vect.y};
}

/////////////////////////////////////////
//           game_drawLine             //
// Function:                           //
//     Draws a line between two points //
// Return value:                       //
//     none                            //
/////////////////////////////////////////
function game_drawLine(srcx, srcy, dstx, dsty, line_style, line_width=2)
{
    var old_width           = game_ctx.lineWidth;
    var old_style           = game_ctx.strokeStyle;

    game_ctx.strokeStyle    = style;
    game_ctx.lineWidth      = line_width;

    game_ctx.beginPath();
    game_ctx.moveTo(srcx, srcy);
    game_ctx.lineTo(dstx, dsty);
    game_ctx.stroke();

    game_ctx.lineWidth      = old_width;
    game_ctx.strokeStyle    = old_style;

    return;
}

//////////////////////////
//    game_drawEllipse  //
// Function:            //
//     Draws an ellipse //
// Return value:        //
//     None             //
//////////////////////////
function game_drawEllipse(x, y, width, height)
{
    game_ctx.beginPath();
    game_ctx.ellipse(x, y, width, height);
    game_ctx.stroke();
}

///////////////////////////////////////////////////////////////////////////////////////
//                                game_fillBox                                       //
// Function:                                                                         //
//     Fills the contents of a box with a specified position, dimensions, and style. //
// Return value:                                                                     //
//     none                                                                          //
///////////////////////////////////////////////////////////////////////////////////////
function game_fillBox(x, y, w, h, style)
{
    var old_style = game_ctx.fillStyle;

    game_ctx.fillStyle = style;
    game_ctx.fillRect(x, y, w, h);

    game_ctx.fillStyle = old_style;

    return;
}