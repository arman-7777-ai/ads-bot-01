import React, { useState } from 'react';
import { Send, CheckCircle, ArrowUpRight, ShieldCheck } from 'lucide-react';

export function PublishingTab() {
  const [publishingId, setPublishingId] = useState<string | null>(null);
  const [deployedItems, setDeployedItems] = useState<Record<string, { creativeId: string; adId: string }>>({});

  const queue = [
    {
      id: 'pub_1',
      title: 'High-ROAS Scaled UGC Remix',
      format: 'MP4 1080x1920',
      account: 'act_10928374',
      status: 'READY_FOR_DEPLOYMENT'
    },
    {
      id: 'pub_2',
      title: '40% Off Offer Carousel Banner',
      format: 'CAROUSEL_IMAGES',
      account: 'act_10928374',
      status: 'APPROVED'
    }
  ];

  const handleDeploy = async (item: any) => {
    setPublishingId(item.id);
    try {
      const res = await fetch('/api/meta/campaigns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'createAd',
          creativeName: item.title,
          adName: `[METAOS] ${item.title}`
        })
      });
      const json = await res.json();
      if (json.success) {
        setDeployedItems((prev) => ({
          ...prev,
          [item.id]: {
            creativeId: json.result?.creativeId || 'cr_default',
            adId: json.result?.adId || 'ad_default'
          }
        }));
      } else {
        alert(json.error || 'Failed to deploy creative to Meta Marketing API');
      }
    } catch (err) {
      alert('Network error while deploying creative to Meta Marketing API');
    } finally {
      setPublishingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-bold text-white">Publishing & Deployment Queue</h3>
        <p className="text-xs text-slate-400">Deploy approved creatives directly to Meta Ad Accounts</p>
      </div>

      <div className="glass-card rounded-2xl border border-white/10 overflow-hidden">
        <div className="p-4 space-y-3">
          {queue.map((q) => {
            const isDeploying = publishingId === q.id;
            const deployedData = deployedItems[q.id];

            return (
              <div key={q.id} className="p-4 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between">
                <div className="space-y-1">
                  <h4 className="font-bold text-sm text-white">{q.title}</h4>
                  <div className="text-xs text-slate-400 font-mono">
                    Format: {q.format} | Account: <span className="text-blue-400">{q.account}</span>
                    {deployedData && (
                      <span className="ml-2 text-emerald-400 font-bold font-mono">
                        ✓ Deployed (Ad ID: {deployedData.adId})
                      </span>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => handleDeploy(q)}
                  disabled={isDeploying || !!deployedData}
                  className={`px-4 py-2 rounded-xl text-white font-semibold text-xs transition-all flex items-center space-x-1 ${
                    deployedData
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 cursor-default'
                      : 'bg-gradient-to-r from-brand-orange to-brand-warm shadow-orange-sm hover:from-brand-darkOrange'
                  }`}
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isDeploying ? 'Deploying to Graph API...' : deployedData ? 'Deployed to Meta' : 'Deploy to Meta Ads →'}</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
