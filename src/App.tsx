import { Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import Home from './pages/Home'
import Summary from './pages/Summary'
import Campaign from './pages/Campaign'
import Directory from './pages/connect/Directory'
import Profile from './pages/connect/Profile'
import Messages from './pages/connect/Messages'
import Volunteer from './pages/connect/Volunteer'
import Events from './pages/events/Events'
import EventDetail from './pages/events/EventDetail'
import FieldGuide from './pages/fieldguide/FieldGuide'
import Archive from './pages/fieldguide/Archive'
import Preferences from './pages/fieldguide/Preferences'
import StudioLayout from './pages/studio/StudioLayout'
import Discover from './pages/studio/Discover'
import Collections from './pages/studio/Collections'
import Watchlist from './pages/studio/Watchlist'
import Review from './pages/studio/Review'
import IssueBuilder, { StudioPreview } from './pages/studio/IssueBuilder'
import Volunteers from './pages/studio/Volunteers'
import { Link } from 'react-router-dom'

function NotFound() {
  return (
    <div className="wrap page-pad">
      <h1 className="page-h">Page not found</h1>
      <p><Link to="/">Go to LEAD Connect home</Link></p>
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="summary" element={<Summary />} />
        <Route path="campaign" element={<Campaign />} />
        <Route path="connect" element={<Directory />} />
        <Route path="connect/messages" element={<Messages />} />
        <Route path="connect/volunteer" element={<Volunteer />} />
        <Route path="connect/:id" element={<Profile />} />
        <Route path="events" element={<Events />} />
        <Route path="events/:id" element={<EventDetail />} />
        <Route path="field-guide" element={<FieldGuide />} />
        <Route path="field-guide/archive" element={<Archive />} />
        <Route path="field-guide/preferences" element={<Preferences />} />
        <Route path="field-guide/:issueId" element={<FieldGuide />} />
        <Route path="studio" element={<StudioLayout />}>
          <Route index element={<Discover />} />
          <Route path="collections" element={<Collections />} />
          <Route path="watchlist" element={<Watchlist />} />
          <Route path="review" element={<Review />} />
          <Route path="issue" element={<IssueBuilder />} />
          <Route path="preview" element={<StudioPreview />} />
          <Route path="volunteers" element={<Volunteers />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
