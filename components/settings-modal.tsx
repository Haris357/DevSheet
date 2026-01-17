'use client';

import { useState, useEffect } from 'react';
import {
  X,
  Key,
  Check,
  AlertCircle,
  Loader2,
  ExternalLink,
  Trash2,
  Shield,
  Terminal,
} from 'lucide-react';
import {
  getGitHubToken,
  setGitHubToken,
  removeGitHubToken,
  validateGitHubToken,
  getRateLimitInfo,
} from '@/lib/github-api';
import { cn } from '@/lib/utils';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const [token, setToken] = useState('');
  const [savedToken, setSavedToken] = useState<string | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [validationResult, setValidationResult] = useState<'valid' | 'invalid' | null>(null);
  const [rateLimit, setRateLimit] = useState<{
    remaining: number;
    limit: number;
    reset: Date;
  } | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMounted(true);
      const existingToken = getGitHubToken();
      setSavedToken(existingToken);
      setToken('');
      setValidationResult(null);
      loadRateLimitInfo();
    } else {
      setMounted(false);
    }
  }, [isOpen]);

  const loadRateLimitInfo = async () => {
    const info = await getRateLimitInfo();
    setRateLimit(info);
  };

  const handleSaveToken = async () => {
    if (!token.trim()) return;

    setIsValidating(true);
    setValidationResult(null);

    const isValid = await validateGitHubToken(token.trim());

    if (isValid) {
      setGitHubToken(token.trim());
      setSavedToken(token.trim());
      setValidationResult('valid');
      setToken('');
      await loadRateLimitInfo();
    } else {
      setValidationResult('invalid');
    }

    setIsValidating(false);
  };

  const handleRemoveToken = () => {
    removeGitHubToken();
    setSavedToken(null);
    setValidationResult(null);
    loadRateLimitInfo();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${mounted ? 'opacity-100' : 'opacity-0'}`}
        onClick={onClose}
      />

      {/* Modal */}
      <div className={`code-block max-w-lg w-full relative z-10 transition-all duration-300 ${mounted ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}>
        {/* Header */}
        <div className="code-header justify-between">
          <div className="flex items-center gap-1.5">
            <span className="code-dot code-dot-red" />
            <span className="code-dot code-dot-yellow" />
            <span className="code-dot code-dot-green" />
            <span className="ml-3 text-xs text-[var(--text-muted)] font-mono">settings.conf</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] rounded transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 md:p-6">
          {/* Rate Limit Info */}
          <div className="card p-4 mb-5">
            <div className="flex items-start gap-3">
              <Shield className="w-4 h-4 text-[var(--warning)] flex-shrink-0 mt-0.5" strokeWidth={1.5} />
              <div className="flex-1">
                <h3 className="text-sm font-mono font-medium text-[var(--text-primary)] mb-1">
                  API Rate Limit
                </h3>
                {rateLimit ? (
                  <div className="text-xs text-[var(--text-secondary)]">
                    <p>
                      <span className="font-mono num text-[var(--text-primary)]">{rateLimit.remaining}</span>
                      <span className="text-[var(--text-muted)]"> / </span>
                      <span className="font-mono num">{rateLimit.limit}</span>
                      <span className="text-[var(--text-muted)]"> requests remaining</span>
                    </p>
                    <p className="text-[10px] text-[var(--text-subtle)] mt-1">
                      Resets at {rateLimit.reset.toLocaleTimeString()}
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-[var(--text-muted)]">Loading rate limit info...</p>
                )}
              </div>
            </div>
          </div>

          {/* Token Section */}
          <div className="mb-5">
            <div className="flex items-center gap-2 mb-3">
              <Key className="w-4 h-4 text-[var(--syntax-keyword)]" strokeWidth={1.5} />
              <h3 className="text-sm font-mono font-medium text-[var(--text-primary)]">
                GitHub Personal Access Token
              </h3>
            </div>

            <p className="text-xs text-[var(--text-muted)] mb-4 leading-relaxed">
              Add a personal access token to increase API rate limits from 60 to 5,000 requests per hour.{' '}
              <a
                href="https://github.com/settings/tokens/new?description=DevSheet&scopes=public_repo"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--syntax-string)] hover:underline inline-flex items-center gap-1"
              >
                Create a token
                <ExternalLink className="w-3 h-3" />
              </a>
            </p>

            {savedToken ? (
              <div className="flex items-center justify-between p-3 rounded-lg bg-[var(--success)]/10 border border-[var(--success)]/30">
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[var(--success)]" />
                  <span className="text-xs font-medium text-[var(--text-primary)]">Token configured</span>
                  <span className="text-[10px] text-[var(--text-muted)] font-mono">
                    ********{savedToken.slice(-4)}
                  </span>
                </div>
                <button
                  onClick={handleRemoveToken}
                  className="p-1.5 text-[var(--error)]/70 hover:text-[var(--error)] rounded transition-colors"
                  title="Remove token"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="relative">
                  <Terminal className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-subtle)]" strokeWidth={1.5} />
                  <input
                    type="password"
                    value={token}
                    onChange={(e) => {
                      setToken(e.target.value);
                      setValidationResult(null);
                    }}
                    placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
                    className="input w-full pl-10 pr-4 py-3 font-mono text-sm"
                  />
                </div>

                {validationResult === 'invalid' && (
                  <div className="flex items-center gap-2 text-xs text-[var(--error)]">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>Invalid token. Please check and try again.</span>
                  </div>
                )}

                {validationResult === 'valid' && (
                  <div className="flex items-center gap-2 text-xs text-[var(--success)]">
                    <Check className="w-3.5 h-3.5" />
                    <span>Token saved successfully!</span>
                  </div>
                )}

                <button
                  onClick={handleSaveToken}
                  disabled={!token.trim() || isValidating}
                  className="btn btn-primary w-full"
                >
                  {isValidating ? (
                    <>
                      <Loader2 className="w-4 h-4 spin" />
                      Validating...
                    </>
                  ) : (
                    <>
                      <Key className="w-4 h-4" />
                      Save Token
                    </>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Info */}
          <p className="text-[10px] text-[var(--text-subtle)] text-center font-mono">
            <span className="text-[var(--syntax-comment)]">// </span>
            Token stored locally, never sent to external servers
          </p>
        </div>
      </div>
    </div>
  );
}
