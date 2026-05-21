import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import Studio from "./pages/Studio";
import Create from "./pages/Create";
import PhotoShoot from "./pages/PhotoShoot";
import LipSync from "./pages/LipSync";
import VFXStudio from "./pages/VFXStudio";
import FaceSwap from "./pages/FaceSwap";
import Gallery from "./pages/Gallery";
import Influencers from "./pages/Influencers";
import CreateInfluencer from "./pages/CreateInfluencer";
import InfluencerDetail from "./pages/InfluencerDetail";
import ContentFeed from "./pages/ContentFeed";

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Studio />} />
        <Route path="/create" element={<Create />} />
        <Route path="/create/photoshoot" element={<PhotoShoot />} />
        <Route path="/create/lipsync" element={<LipSync />} />
        <Route path="/create/vfx" element={<VFXStudio />} />
        <Route path="/create/faceswap" element={<FaceSwap />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/influencers" element={<Influencers />} />
        <Route path="/influencers/new" element={<CreateInfluencer />} />
        <Route path="/influencers/:id" element={<InfluencerDetail />} />
        <Route path="/content" element={<ContentFeed />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
