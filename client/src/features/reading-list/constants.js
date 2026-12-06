import waves from "../../assets/backgrounds/waves.png";

// How the reader fills their shelf: we pick books from chosen categories, or they pick them.
export const SELECTION = { CHOOSE_FOR_ME: "choose for me", SELF: "i will choose" };

// The warm, wave-patterned panel behind the wizard and the shelf.
export const PANEL_SX = {
    width: "100%",
    px: { xs: 3, sm: 4 },
    backgroundImage: `url(${waves})`,
    backgroundPosition: "left top",
    backgroundSize: "600px",
};
