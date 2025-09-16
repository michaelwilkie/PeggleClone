//////////////////////////////////////////////////////////
// game_wall.js                                         //
// Wall class for static non-moving rectangular objects //
//////////////////////////////////////////////////////////

// Render / Physics constants
const GAME_WALL__DEFAULT__STATIC = true; // [Boolean] Default 'staticness' of a wall

class Game_Wall
{
    constructor(x, y, w, h, options=null)
    {
        if (options != null)
        {
            this.render_options = options;
        }
        else
        {
            this.render_options = {
                isStatic: GAME_WALL__DEFAULT__STATIC
            }
        }

        this.MatterJS_wall = game_core.MatterJS_Bodies.rectangle
        (
            x,
            y,
            w,
            h,
            this.render_options
        );

        game_objects_list.push(this);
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
        return this.MatterJS_wall;
    }

    
    /////////////////////////////////////////////
    // Game_CannonBall.getType                 //
    // Function:                               //
    //     Gets the type of object as a string //
    // Return value:                           //
    //     String                              //
    /////////////////////////////////////////////
    getType()
    {
        return GAME_OBJECT_TYPE.OTHER;
    }
} // End of class Game_Wall