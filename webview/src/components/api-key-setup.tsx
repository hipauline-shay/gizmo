import { postMessage } from '../hooks/use-vscode'
import { providerIds, providerInfo } from '../../../src/shared/ai-providers'

export const ApiKeySetup = () => (
  <section className="key-setup" aria-label="Set up your API key">
    <h2 className="key-setup-title">First, give me a key (2 minutes)</h2>
    <p className="key-setup-copy">
      Gizmo is free. I run on your own API key from Anthropic (Claude), OpenAI or xAI (Grok).
      Checking one screen or feature costs about 35 cents with Claude, 20 cents with OpenAI or 15
      cents with Grok, and I show the price before and after every scan.
    </p>
    <div className="key-setup-sample">
      <span>Not sure yet? See what I'd tell you about a small demo app first.</span>
      <button
        type="button"
        className="ghost-button"
        onClick={() => postMessage({ type: 'showSample' })}
      >
        See a sample report
      </button>
    </div>
    <ol className="key-setup-steps">
      <li>
        <div className="key-setup-step">
          <span>Create a key at Anthropic, OpenAI or xAI (sign up free, add a little credit).</span>
          <div className="key-setup-links">
            {providerIds.map((provider) => (
              <button
                key={provider}
                type="button"
                className="ghost-button"
                onClick={() => postMessage({ type: 'openKeyPage', provider })}
              >
                Open {providerInfo[provider].keyPageLabel}
              </button>
            ))}
          </div>
        </div>
      </li>
      <li>
        <div className="key-setup-step">
          <span>Copy the key, then paste it here. I'll tell which company it's from.</span>
          <button
            type="button"
            className="primary-button"
            onClick={() => postMessage({ type: 'addApiKey' })}
          >
            Add my key
          </button>
        </div>
      </li>
      <li>
        <div className="key-setup-step">
          <span>Ask me about any screen or feature. That's it.</span>
        </div>
      </li>
    </ol>
    <p className="key-setup-note">
      Your key stays on this computer in secure storage. It's never shared or sent anywhere except
      the company it came from.
    </p>
  </section>
)
