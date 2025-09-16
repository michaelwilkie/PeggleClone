///////////////////////////////////////////////////////////////////////////////////
// ui_game_stats.js                                                              //
// Contains the UI_Game_Stats, displaying info about the game on the side panels //
///////////////////////////////////////////////////////////////////////////////////
"use strict";

////////////////////////////////////////
// Font constants
const UI_GAME_STATS__DEFAULT__FONT         = "Arial"; // [String] Default font of the panel text
const UI_GAME_STATS__DEFAULT__FONT_SIZE    = "20"   ; // [String] Default size of the panel text

////////////////////////////////////////
// Label constants
const UI_GAME_STATS__LEFT_PANEL__LABEL__X      = SCREEN_COLUMN_PADDING / 2; // [Number] X position of the label
const UI_GAME_STATS__LEFT_PANEL__LABEL__Y      = SCREEN_HEIGHT         / 6; // [Number] Y position of the label
const UI_GAME_STATS__LEFT_PANEL__LABEL__WIDTH  = SCREEN_COLUMN_PADDING    ; // [Number] Width of the label
const UI_GAME_STATS__LEFT_PANEL__LABEL__HEIGHT = SCREEN_HEIGHT         / 6; // [Number] Height of the label

////////////////////////////////////////
// Text variables
var ui_game_stats__left_panel__label__text  = "Score"; // [String] Text on the left panel
var ui_game_stats__left_panel__label__score = 0      ; // [Number] Copy of the game's score
/*

+---------+-------------------------+---------+
|         |                         |         |
|         |                         |         |
|         |                         |         |
|         |                         |         |
|  Left   |       Game Area         |  Right  |
|  Panel  |                         |  Panel  |
|         |                         |         |
|         |                         |         |
|         |                         |         |
|         |                         |         |
+---------+-------------------------+---------+

Left Panel
    Ball count
    Score

Right Panel
    Current multiplier
    Current bonuses (special points awarded for ball tricks)

*/

class UI_Game_Stats extends UI_Component
{
    constructor()
    {
        // Call the parent class constructor
        super();

        // Initialize the panel components
        this.ui_left_panel  = this.buildLeftPanel();
        this.ui_right_panel = this.buildRightPanel();

        // Add the components to the UI Component's render list
        this.addComponent(this.ui_left_panel);
        this.addComponent(this.ui_right_panel);
    } // End of UI_Game_Stats.constructor()

    //////////////////////////////////////////
    // UI_Game_Stats.buildLeftPanel         //
    // Function:                            //
    //     Creates the left panel component //
    // Return value:                        //
    //     UI_Component                     //
    //////////////////////////////////////////
    buildLeftPanel()
    {
        var ui_left_panel = new UI_Component();

        ui_left_panel.addComponent
        (
            new UI_Label
            (
                ui_game_stats__left_panel__label__text  , // text
                UI_GAME_STATS__LEFT_PANEL__LABEL__X     , // x
                UI_GAME_STATS__LEFT_PANEL__LABEL__Y     , // y
                UI_GAME_STATS__LEFT_PANEL__LABEL__WIDTH , // width
                UI_GAME_STATS__LEFT_PANEL__LABEL__HEIGHT, // height
                UI_GAME_STATS__DEFAULT__FONT            , // font
                UI_GAME_STATS__DEFAULT__FONT_SIZE         // font_size
            )
        );

        return ui_left_panel;
    } // End of UI_Game_Stats.buildLeftPanel()

    ///////////////////////////////////////////
    // UI_Game_Stats.buildRightPanel         //
    // Function:                             //
    //     Creates the right panel component //
    // Return value:                         //
    //     UI_Component                     //
    ///////////////////////////////////////////
    buildRightPanel()
    {
        var ui_right_panel = new UI_Component();

        return ui_right_panel;
    } // End of UI_Game_Stats.buildRightPanel()

    ////////////////////////////////////////
    // UI_Game_Stats.draw                 //
    // Function:                          //
    //     Draws all the child components //
    // Return value:                      //
    //     None                           //
    ////////////////////////////////////////
    draw()
    {
        // Draw the child components
        for (var i = 0; i < this.component_list.length; i++)
        {
            this.component_list[i].draw();
        } // End of for (var i = 0; i < this.component_list.length; i++)

    } // End of UI_Game_Stats.draw()

}; // End of class UI_Game_Stats