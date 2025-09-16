///////////////////////////////////////////////////////////////////////////////////////
// game_peggle_object.js                                                             //
// Super class of all objects in the game, used to keep track of all spawned objects //
///////////////////////////////////////////////////////////////////////////////////////
"use strict";

class Game_PeggleObject
{
    constructor()
    {
        // Add to the global object list
        game_objects_list.push(this);

        this.iType = GAME_OBJECT_TYPE.OTHER;
    }

    ////////////////////////////////////////////////
    // Game_PeggleObject.killSelf                 //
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

    }

    ///////////////////////////////////////////////////////
    // Game_PeggleObject.hit                             //
    // Function:                                         //
    //     Default collision function for peggle objects //
    // Return value:                                     //
    //     None                                          //
    ///////////////////////////////////////////////////////
    hit()
    {

    } // End of Game_PeggleObject.hit()

    /////////////////////////////////////////////
    // Game_PeggleObject.getType               //
    // Function:                               //
    //     Gets the type of object as a string //
    // Return value:                           //
    //     String                              //
    /////////////////////////////////////////////
    getType()
    {
        return this.iType;
    }
} // End of class Game_PeggleObject