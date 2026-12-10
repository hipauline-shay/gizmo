import { postMessage } from '../hooks/use-vscode'

interface SampleBannerProps {
  hasApiKey: boolean
}

export const SampleBanner = ({ hasApiKey }: SampleBannerProps) => (
  <section className="sample-banner" aria-label="Sample report">
    <p className="sample-banner-copy">
      <strong>Sample report.</strong> This is what I found in Brew Buddy, a made-up coffee app.
      {hasApiKey
        ? ' Your key is ready, so close this to check your own project.'
        : ' Add your own key and I will check your project the same way.'}
    </p>
    <div className="sample-banner-actions">
      {!hasApiKey && (
        <button
          type="button"
          className="primary-button"
          onClick={() => postMessage({ type: 'addApiKey' })}
        >
          Add my key
        </button>
      )}
      <button
        type="button"
        className={hasApiKey ? 'primary-button' : 'ghost-button'}
        onClick={() => postMessage({ type: 'closeSample' })}
      >
        Close sample
      </button>
    </div>
  </section>
)
