import React, { useState } from 'react';
import { RoomAnalysis } from '../types';
import { CheckCircle, AlertCircle, Package, ArrowRight, List, ChevronRight } from 'lucide-react';
import { Tooltip } from './Tooltip';

interface AnalysisViewProps {
  analysis: RoomAnalysis;
  image: string;
}

export const AnalysisView: React.FC<AnalysisViewProps> = ({ analysis, image }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'plan'>('overview');

  const getClutterColor = (level: string) => {
    switch (level) {
      case 'Low': return 'bg-green-100 text-green-800 border-green-200';
      case 'Medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'High': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-slate-100 text-slate-800';
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100">
      {/* Header Image & Summary */}
      <div className="relative h-64 md:h-80 bg-slate-900 group">
        <img 
          src={image} 
          alt="Room" 
          className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent">
          <div className="absolute bottom-0 left-0 p-6 w-full text-white">
            <div className="flex items-center gap-3 mb-2">
              <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${getClutterColor(analysis.clutterLevel)}`}>
                {analysis.clutterLevel} Clutter
              </span>
              <span className="text-sm font-medium opacity-90 tracking-wide text-white/90 uppercase">{analysis.roomType}</span>
            </div>
            <h2 className="text-2xl font-bold leading-tight mb-2 text-white">{analysis.summary}</h2>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200">
        <Tooltip content="View analysis details & tips" className="flex-1" position="bottom">
          <button
            onClick={() => setActiveTab('overview')}
            className={`w-full py-4 text-sm font-medium text-center transition-colors ${activeTab === 'overview' ? 'text-primary border-b-2 border-primary' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Insights & Tips
          </button>
        </Tooltip>
        
        <Tooltip content="View step-by-step guide" className="flex-1" position="bottom">
          <button
            onClick={() => setActiveTab('plan')}
            className={`w-full py-4 text-sm font-medium text-center transition-colors ${activeTab === 'plan' ? 'text-primary border-b-2 border-primary' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Action Plan
          </button>
        </Tooltip>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50">
        {activeTab === 'overview' && (
          <div className="space-y-8 animate-fadeIn">
            
            {/* Clutter Items */}
            <section>
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                <AlertCircle className="w-4 h-4" /> Detected Clutter
              </h3>
              <div className="flex flex-wrap gap-2">
                {analysis.identifiedItems.map((item, idx) => (
                  <span key={idx} className="bg-white border border-slate-200 px-3 py-1.5 rounded-md text-slate-700 text-sm shadow-sm flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-orange-400"></span>
                    {item}
                  </span>
                ))}
              </div>
            </section>

            {/* Suggestions */}
            <section>
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                <Package className="w-4 h-4" /> Recommendations
              </h3>
              <div className="grid gap-4 md:grid-cols-2">
                {analysis.organizationTips.map((tip, idx) => (
                  <div key={idx} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                    <h4 className="font-semibold text-slate-900 mb-2">{tip.title}</h4>
                    <p className="text-sm text-slate-600 mb-3 leading-relaxed">{tip.description}</p>
                    {tip.suggestedProduct && (
                      <div className="mt-3 pt-3 border-t border-slate-100 flex items-center text-xs font-medium text-primary">
                         <span className="bg-primary/10 p-1 rounded mr-2"><Package className="w-3 h-3" /></span>
                         Try: {tip.suggestedProduct}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {activeTab === 'plan' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-6 mb-6">
               <h3 className="text-blue-900 font-semibold mb-2">Ready to start?</h3>
               <p className="text-blue-700 text-sm">Follow this step-by-step guide to reclaim your space. Take it one step at a time!</p>
            </div>

            <div className="space-y-4">
              {analysis.actionPlan.map((step, idx) => (
                <div key={idx} className="flex gap-4 group">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-white border-2 border-slate-200 text-slate-400 font-bold flex items-center justify-center text-sm group-hover:border-primary group-hover:text-primary transition-colors">
                    {idx + 1}
                  </div>
                  <div className="flex-1 bg-white p-4 rounded-xl border border-slate-200 shadow-sm group-hover:border-primary/30 transition-colors">
                    <p className="text-slate-700 leading-relaxed">{step}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
