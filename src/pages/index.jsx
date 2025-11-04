import Layout from "./Layout.jsx";

import Dashboard from "./Dashboard";

import Income from "./Income";

import Expenses from "./Expenses";

import Analytics from "./Analytics";

import Goals from "./Goals";

import Settings from "./Settings";

import Accounts from "./Accounts";

import Import from "./Import";

import Investments from "./Investments";

import Admin from "./Admin";

import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';

const PAGES = {
    
    Dashboard: Dashboard,
    
    Income: Income,
    
    Expenses: Expenses,
    
    Analytics: Analytics,
    
    Goals: Goals,
    
    Settings: Settings,
    
    Accounts: Accounts,
    
    Import: Import,
    
    Investments: Investments,
    
    Admin: Admin,
    
}

function _getCurrentPage(url) {
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }
    let urlLastPart = url.split('/').pop();
    if (urlLastPart.includes('?')) {
        urlLastPart = urlLastPart.split('?')[0];
    }

    const pageName = Object.keys(PAGES).find(page => page.toLowerCase() === urlLastPart.toLowerCase());
    return pageName || Object.keys(PAGES)[0];
}

// Create a wrapper component that uses useLocation inside the Router context
function PagesContent() {
    const location = useLocation();
    const currentPage = _getCurrentPage(location.pathname);
    
    return (
        <Layout currentPageName={currentPage}>
            <Routes>            
                
                    <Route path="/" element={<Dashboard />} />
                
                
                <Route path="/Dashboard" element={<Dashboard />} />
                
                <Route path="/Income" element={<Income />} />
                
                <Route path="/Expenses" element={<Expenses />} />
                
                <Route path="/Analytics" element={<Analytics />} />
                
                <Route path="/Goals" element={<Goals />} />
                
                <Route path="/Settings" element={<Settings />} />
                
                <Route path="/Accounts" element={<Accounts />} />
                
                <Route path="/Import" element={<Import />} />
                
                <Route path="/Investments" element={<Investments />} />
                
                <Route path="/Admin" element={<Admin />} />
                
            </Routes>
        </Layout>
    );
}

export default function Pages() {
    return (
        <Router>
            <PagesContent />
        </Router>
    );
}