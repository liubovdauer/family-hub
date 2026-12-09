function getGreeting(hour: number): string {
  if (hour < 11) return 'Guten Morgen!'
  if (hour < 18) return 'Guten Tag!'
  if (hour < 22) return 'Guten Abend!'
  return 'Gute Nacht!'
}

type WelcomeBannerProps = {
  now: Date
}

function WelcomeBanner({ now }: WelcomeBannerProps) {
  const dateLabel = new Intl.DateTimeFormat('de-DE', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(now)

  return (
    <section className="dashboard-welcome" aria-labelledby="dashboard-greeting">
      <div className="dashboard-welcome-copy">
        <span className="welcome-label">
          <span className="welcome-label-dot" />
          Euer Familien-Dashboard
        </span>
        <h2 id="dashboard-greeting">{getGreeting(now.getHours())}</h2>
        <p className="dashboard-date">{dateLabel}</p>
      </div>
      <div className="dashboard-welcome-art" aria-hidden="true">
        <span className="welcome-art-sun" />
        <span className="welcome-art-hill hill-back" />
        <span className="welcome-art-hill hill-front" />
        <span className="welcome-art-sparkle">✦</span>
      </div>
    </section>
  )
}

export default WelcomeBanner
