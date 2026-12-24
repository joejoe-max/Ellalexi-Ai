import { Route, Routes } from "react-router-dom";
import AppShell from "./components/AppShell.jsx";
import LandingPage from "./pages/LandingPage.jsx";
import HomePage from "./pages/HomePage.jsx";
import UploadPage from "./pages/UploadPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import AboutPage from "./pages/AboutPage.jsx";
import SettingsPage from "./pages/SettingsPage.jsx";
import NewsPage from "./pages/NewsPage.jsx";
import AssistantPage from "./pages/AssistantPage.jsx";
import RightsPage from "./pages/RightsPage.jsx";
import WeeklyReportPage from "./pages/WeeklyReportPage.jsx";
import LegalResearchPage from "./pages/LegalResearchPage.jsx";
import OfflinePage from "./pages/OfflinePage.jsx";
export default function App() {
 return <Routes><Route path="/" element={<LandingPage/>}/><Route element={<AppShell/>}>
  <Route path="/app" element={<HomePage/>}/><Route path="/upload" element={<UploadPage/>}/><Route path="/about" element={<AboutPage/>}/><Route path="/settings" element={<SettingsPage/>}/><Route path="/news" element={<NewsPage/>}/><Route path="/rights" element={<RightsPage/>}/><Route path="/weekly-report" element={<WeeklyReportPage/>}/><Route path="/legal-research" element={<LegalResearchPage/>}/><Route path="/offline" element={<OfflinePage/>}/><Route path="/ask-ella" element={<AssistantPage mode="ask"/>}/><Route path="/court-procedures" element={<AssistantPage mode="court"/>}/><Route path="/emergency" element={<AssistantPage mode="emergency"/>}/><Route path="*" element={<NotFoundPage/>}/>
 </Route></Routes>;
}
