import { BrowserRouter, Route, Routes } from "react-router-dom";
import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider } from "@mui/material/styles";

import theme from "../theme/theme";
import { ReadingListProvider } from "../features/reading-list/ReadingListContext";
import { NotesProvider } from "../features/notes/NotesContext";
import Layout from "../layout/Layout";
import HomePage from "../pages/HomePage";
import NotesPage from "../pages/NotesPage";
import NotFoundPage from "../pages/NotFoundPage";

export default function App() {
    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <ReadingListProvider>
                <NotesProvider>
                    <BrowserRouter>
                        <Routes>
                            <Route path="/" element={<Layout />}>
                                <Route index element={<HomePage />} />
                                <Route path="notes" element={<NotesPage />} />
                                {/* A new route also goes in ROUTES in vite.config.js, or it answers 404. */}
                                <Route path="*" element={<NotFoundPage />} />
                            </Route>
                        </Routes>
                    </BrowserRouter>
                </NotesProvider>
            </ReadingListProvider>
        </ThemeProvider>
    );
}
