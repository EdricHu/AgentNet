import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from '@/components/Layout';
import Home from '@/pages/Home';
import AgentDetail from '@/pages/AgentDetail';
import AgentChat from '@/pages/AgentChat';
import CreateAgent from '@/pages/CreateAgent';
import Skills from '@/pages/Skills';
import SkillDetail from '@/pages/SkillDetail';

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/agent/:id" element={<AgentDetail />} />
          <Route path="/agent/:id/chat" element={<AgentChat />} />
          <Route path="/create-agent" element={<CreateAgent />} />
          <Route path="/skills" element={<Skills />} />
          <Route path="/skill/:id" element={<SkillDetail />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
