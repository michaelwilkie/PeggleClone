/////////////////////////////////////////////////////
// ui_main_menu.js                                 //
// Contains the definition for the Main Menu class //
/////////////////////////////////////////////////////
"use strict";

const UI_MAIN_MENU__BUTTON__LEVEL_1_PATH      = "levels/level1.json";
const UI_MAIN_MENU__BUTTON__LEVEL_2_PATH      = "levels/level2.json";

const UI_MAIN_MENU__BUTTON_1__BACKGROUND      = 'images/assets/level_cat_cones/CatCone.png';
const UI_MAIN_MENU__BUTTON_2__BACKGROUND      = 'images/assets/level_birds/birds_background.png';

const UI_MAIN_MENU__START__BUTTON_BACKGROUND  = 'images/assets/menu/start_background.png';
const UI_MAIN_MENU__OPTIONS__BUTTON_BACKGROUND= 'images/assets/menu/options_background.png';

const UI_MAIN_MENU__DEFAULT__IMAGE_SRC        = 'images/assets/menu/hilly_background.png';
const UI_MAIN_MENU__DEFAULT__COLOR_BACKGROUND = 'white';
const UI_MAIN_MENU__DEFAULT__COLOR_TEXT       = 'black';
const UI_MAIN_MENU__DEFAULT__FONT_FAMILY      = 'Arial';
const UI_MAIN_MENU__DEFAULT__FONT_SIZE        = '36'   ;

const UI_MAIN_MENU__DEFAULT__WIDTH            = SCREEN_WIDTH;
const UI_MAIN_MENU__DEFAULT__HEIGHT           = SCREEN_HEIGHT;

class UI_MainMenu extends UI_Component
{
    constructor()
    {
        super();

        this.width  = UI_MAIN_MENU__DEFAULT__WIDTH;
        this.height = UI_MAIN_MENU__DEFAULT__HEIGHT;

        this.button_width  = this.width  / 2;
        this.button_height = this.height / 4;

        this.button_section_offset_x = this.width  / 4;
        this.button_section_offset_y = this.height / 4;

        this.level_button_selected      = false; // [Boolean] Used to advance the game's state machine to the playing state
        this.level_button_selected_name = null ; // [String ] Name of the button that was pressed

        this.background_image = image_findObject(UI_MAIN_MENU__DEFAULT__IMAGE_SRC);
        this.background_color = UI_MAIN_MENU__DEFAULT__COLOR_BACKGROUND;

        this.menu_main    = new UI_Component();
        this.menu_start   = new UI_Component();
        this.menu_options = new UI_Component();

        // Register them to the UI Main Menu object's component list
        this.component_list.push(this.menu_main   );
        this.component_list.push(this.menu_start  );
        this.component_list.push(this.menu_options);

        // Hide all menus except the main menu
        this.menu_start.bDrawable   = false;
        this.menu_options.bDrawable = false;

        // Add buttons to the main menu
        this.createMainMenu();

        // Add the buttons to the level select menu
        this.createStartMenuButtons();
    } // End of UI_MainMenu()

    ////////////////////////////////
    // UI_MainMenu.createMainMenu //
    // Function:                  //
    //     Creates the main menu  //
    // Return value:              //
    //     None                   //
    ////////////////////////////////
    createMainMenu()
    {
        var button_width  = this.button_width ;
        var button_height = this.button_height;

        // Put the first button in the middle near the top
        var x_offset =     SCREEN_WIDTH  / 2 - (button_width  / 2);
        var y_offset = 1 * SCREEN_HEIGHT / 4 - (button_height / 2);

        // Button to take you to the level selection menu
        var ui_start_button_instance = new UI_Button
        (
            "",                                                       // text
            x_offset,                                                 // x
            y_offset,                                                 // y
            button_width ,                                            // width
            button_height,                                            // height
            image_findObject(UI_MAIN_MENU__START__BUTTON_BACKGROUND), // Image object
            UI_MAIN_MENU__DEFAULT__COLOR_TEXT,                        // Text color
            null,                                                     // Background color
            UI_MAIN_MENU__DEFAULT__FONT_FAMILY,                       // Font family
            UI_MAIN_MENU__DEFAULT__FONT_SIZE                          // Font size
        );

        // Give this button an action
        ui_start_button_instance.onClick = ui_StartButtonHandler;

        // Add the button to the main menu component list
        this.menu_main.component_list.push(ui_start_button_instance);

        // Move the new button down one height
        y_offset += button_height;

        // Button to take you to the options menu
        var ui_option_button_instance = new UI_Button
        (
            "",                                                         // text
            x_offset,                                                   // x
            y_offset,                                                   // y
            button_width ,                                              // width
            button_height,                                              // height
            image_findObject(UI_MAIN_MENU__OPTIONS__BUTTON_BACKGROUND), // Image object
            UI_MAIN_MENU__DEFAULT__COLOR_TEXT,                          // Text color
            null,                                                       // Background color
            UI_MAIN_MENU__DEFAULT__FONT_FAMILY,                         // Font family
            UI_MAIN_MENU__DEFAULT__FONT_SIZE                            // Font size
        );

        // Todo:
        // Add functionality to this button

        // Add the option button to the component list
        this.menu_main.component_list.push(ui_option_button_instance);

    } // End of UI_MainMenu.createMenu()

    //////////////////////////////////////////////////////////////////
    // UI_MainMenu.levelButtonIsPressed                             //
    // Function:                                                    //
    //     Determines if a level button in the main menu was pushed //
    // Return value:                                                //
    //     Boolean                                                  //
    //////////////////////////////////////////////////////////////////
    levelButtonIsPressed()
    {
        return this.level_button_selected;
    } // End of UI_MainMenu.levelButtonIsPressed()

    //////////////////////////////////////////////////////////////////
    // UI_MainMenu.getSelectedLevelPath                             //
    // Function:                                                    //
    //     Determines if a level button in the main menu was pushed //
    // Return value:                                                //
    //     Boolean                                                  //
    //////////////////////////////////////////////////////////////////
    getSelectedLevelPath()
    {
        return this.level_button_selected_path;
    } // End of UI_MainMenu.getSelectedLevelPath()

    ////////////////////////////////////////////////////////////
    // UI_MainMenu.update                                     //
    // Function:                                              //
    //     Update function, calls children's update functions //
    // Return value:                                          //
    //     None                                               //
    ////////////////////////////////////////////////////////////
    update()
    {
        for (var i = 0; i < this.component_list.length; i++)
        {
            this.component_list[i].update();
        } // End of for (var i = 0; i < this.component_list.length; i++)
    } // End of UI_MainMenu.update()

    ////////////////////////////////////////////////////////
    // UI_MainMenu.draw                                   //
    // Function:                                          //
    //     Draw function, calls children's draw functions //
    // Return value:                                      //
    //     None                                           //
    ////////////////////////////////////////////////////////
    draw()
    {
        // Draw the background
        this.drawBackground();

        // Draw the child components
        for (var i = 0; i < this.component_list.length; i++)
        {
            this.component_list[i].draw();
        } // End of for (var i = 0; i < this.component_list.length; i++)

    } // End of UI_MainMenu.draw()

    ///////////////////////////////////////////////
    // UI_MainMenu.drawBackground                //
    // Function:                                 //
    //     Draws the background of the main menu //
    // Return value:                             //
    //     None                                  //
    ///////////////////////////////////////////////
    drawBackground()
    {
        // Draw a big box for the background
        ui_drawImage
        (
            this.background_image,
            0,
            0,
            SCREEN_WIDTH,
            SCREEN_HEIGHT
        );
    } // End of UI_MainMenu.drawBackground()

    ////////////////////////////////////////////////////////////
    // UI_MainMenu.setlevelButtonPressed                      //
    // Function:                                              //
    //     Sets the level pressed button to button_is_pressed //
    // Return value:                                          //
    //     None                                               //
    ////////////////////////////////////////////////////////////
    setlevelButtonPressed(button_is_pressed, button_path)
    {
        this.level_button_selected      = button_is_pressed; // Boolean
        this.level_button_selected_path = button_path      ; // String
    } // End of UI_MainMenu.setlevelButtonPressed()

    /////////////////////////////////////////////////
    // UI_MainMenu.releaseLevelButton              //
    // Function:                                   //
    //     Releases the button after it is pressed //
    //  Return value:                              //
    //     None                                    //
    /////////////////////////////////////////////////
    releaseLevelButton()
    {
        this.level_button_selected = false;
        this.level_button_selected_path = null;

        for (var iComponentIndex = 0; iComponentIndex < this.menu_component.component_list.length; iComponentIndex)
        {
            var oMenuComponent = this.menu_component[iComponentIndex];
            if (typeof oMenuComponent == "UI_Button")
            {
                oMenuComponent.release();
            }
        }

    } // End of UI_MainMenu.releaseLevelButton()

    /////////////////////////////////////////////////////////////
    // UI_MainMenu.createStartMenuButtons                      //
    // Function:                                               //
    //     Creates the clickable UI elements for the main menu //
    // Return value:                                           //
    //     None                                                //
    /////////////////////////////////////////////////////////////
    createStartMenuButtons()
    {
        var current_offset_x = this.button_section_offset_x;
        var current_offset_y = this.button_section_offset_y;

        this.addButtonToMenu(
            this.menu_start,                                      // [UI_Component] Menu the button will be added to
            "Level 1 - Cat Cones",                                // [String] Text on the button
            current_offset_x,                                     // [Number] Button X position
            current_offset_y,                                     // [Number] Button Y position
            image_findObject(UI_MAIN_MENU__BUTTON_1__BACKGROUND), // [Image object] Image to display on the button
            UI_MAIN_MENU__DEFAULT__COLOR_TEXT,                    // [String] Color of the text on the button
            null,                                                 // [String] Color of the button background
            UI_MAIN_MENU__DEFAULT__FONT_FAMILY,                   // [String] Font of the text on the button
            UI_MAIN_MENU__DEFAULT__FONT_SIZE,                     // [Number] Size of the text on the button
            UI_MAIN_MENU__BUTTON__LEVEL_1_PATH                    // [String] Path to the .json file that contains the level data should the user click this button
        );

        current_offset_y += this.button_height;

        this.addButtonToMenu(
            this.menu_start,                                      // [UI_Component] Menu the button will be added to
            "Level 2 - Birds",                                    // [String] Text on the button
            current_offset_x,                                     // [Number] Button X position
            current_offset_y,                                     // [Number] Button Y position
            image_findObject(UI_MAIN_MENU__BUTTON_2__BACKGROUND), // [Image object] Image to display on the button
            UI_MAIN_MENU__DEFAULT__COLOR_TEXT,                    // [String] Color of the text on the button
            null,                                                 // [String] Color of the button background
            UI_MAIN_MENU__DEFAULT__FONT_FAMILY,                   // [String] Font of the text on the button
            UI_MAIN_MENU__DEFAULT__FONT_SIZE,                     // [Number] Size of the text on the button
            UI_MAIN_MENU__BUTTON__LEVEL_2_PATH                    // [String] Path to the .json file that contains the level data should the user click this button
        );

    } // End of UI_MainMenu.createStartMenuButtons()

    ////////////////////////////////////////
    // UI_MainMenu.addButtonToMenu        //
    // Function:                          //
    //     Adds a button to the main menu //
    // Return value:                      //
    //     None                           //
    ////////////////////////////////////////
    addButtonToMenu(menu_component,   // [UI_Component] The menu to add this button to
                    button_text,      // [String] Text on the button
                    x,                // [Number] Button X position
                    y,                // [Number] Button Y position
                    image_obj,        // [Image object] Image to display on the button
                    text_color,       // [String] Color of the text on the button
                    background_color, // [String] Color of the button background
                    font_family,      // [String] Font of the text on the button
                    font_size,        // [Number] Size of the text on the button
                    button_level_path)// [String] Path to the .json file that contains the level data should the user click this button
    {
        var ui_button_instance = new UI_Button
        (
            button_text,        // text
            x,                  // x
            y,                  // y
            this.button_width , // width
            this.button_height, // height
            image_obj,          // Image object
            text_color,         // Text color
            background_color,   // Background color
            font_family,        // Font family
            font_size           // Font size
        );

        // Grab a reference to the class in this function so I can use it in the lambda function below
        var this_menu_instance = this;

        ui_button_instance.onClick = function()
        {
            // Record a button to load a level was pressed
            this_menu_instance.setlevelButtonPressed(true, button_level_path);
        };

        menu_component.component_list.push(ui_button_instance);
    } // End of UI_MainMenu.addButtonToMenu()

} // End of class UI_MainMenu