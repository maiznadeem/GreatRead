import { BrowserRouter, Route, Routes } from "react-router-dom";
import GlobalStyles from "@mui/material/GlobalStyles";
import { StyledEngineProvider, ThemeProvider } from "@mui/material/styles";

import theme from "./theme/theme";
import { ReadingListProvider } from "./context/ReadingListContext";
import { NotesProvider } from "./context/NotesContext";
import Layout from "./components/Layout";
import HomePage from "./pages/HomePage";
import Notes from "./pages/Notes";
import NotFound from "./pages/NotFound";

const CSS_LAYER_ORDER = "@layer theme, base, mui, components, utilities;";

export default function App() {
    // enableCssLayer puts MUI's styles in the `mui` layer so Tailwind utility classes can override
    // them. MUI injects its styles at the top of <head>, so the layer order is declared here, first.
    return (
        <StyledEngineProvider enableCssLayer>
            <GlobalStyles styles={CSS_LAYER_ORDER} />
            <ThemeProvider theme={theme}>
                <ReadingListProvider>
                    <NotesProvider>
                        <BrowserRouter>
                            <Routes>
                                <Route path="/" element={<Layout />}>
                                    <Route index element={<HomePage />} />
                                    <Route path="notes" element={<Notes />} />
                                    <Route path="*" element={<NotFound />} />
                                </Route>
                            </Routes>
                        </BrowserRouter>
                    </NotesProvider>
                </ReadingListProvider>
            </ThemeProvider>
        </StyledEngineProvider>
    );
}
