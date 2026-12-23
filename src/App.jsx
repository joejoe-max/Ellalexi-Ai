import {Route,Routes} from "react-router-dom";
import AppShell from "./components/AppShell.jsx";
import HomePage from "./pages/HomePage.jsx";
import UploadPage from "./pages/UploadPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import AboutPage from "./pages/AboutPage.jsx";
import SettingsPage from "./pages/SettingsPage.jsx";
import NewsPage from "./pages/NewsPage.jsx";
import AssistantPage from "./pages/AssistantPage.jsx";
export default function App(){return <AppShell><Routes><Route path="/" element={<HomePage/>}/><Route path="/upload" element={<UploadPage/>}/><Route path="/about" element={<AboutPage/>}/><Route path="/settings" element={<SettingsPage/>}/><Route path="/news" element={<NewsPage/>}/><Route path="/ask-ella" element={<AssistantPage mode="ask"/>}/><Route path="/court-procedures" element={<AssistantPage mode="court"/>}/><Route path="/emergency" element={<AssistantPage mode="emergency"/>}/><Route path="*" element={<NotFoundPage/>}/></Routes></AppShell>}
