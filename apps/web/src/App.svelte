<script lang="ts">
  import { FORMAT_VERSION } from "@cubesynk/core";

  const apps = [
    { name: "csTimer", read: "v0.2", write: "v0.3" },
    { name: "Twisty Timer", read: "v0.2", write: "v0.3" },
    { name: "NexusTimer", read: "v0.2", write: "v0.3" },
    { name: "CubeDesk", read: "v0.4", write: "—" },
  ];
</script>

<div class="page">
  <header class="form-head">
    <span class="mark" aria-hidden="true">
      {#each Array(9) as _, i}<span class:red={i === 2}></span>{/each}
    </span>
    <span class="brand">CubeSynk</span>
    <span class="form-no">BACKUP CONVERSION FORM · NO. 001</span>
    <nav aria-label="Main">
      <a href="https://docs.cubesynk.myptr.cc">Guide</a>
      <a href="https://github.com/CubeSynk/cubesynk">GitHub</a>
    </nav>
  </header>

  <main>
    <section class="status">
      <p class="step">1 · STATUS</p>
      <h1>The converter is being built.</h1>
      <p class="lead">
        CubeSynk will read your csTimer, Twisty Timer and NexusTimer backups, merge them, and give
        you one file for the app you are moving to. Your files stay on your device.
      </p>
      <a class="button" href="https://github.com/orgs/CubeSynk/projects/1">Follow the roadmap</a>
    </section>

    <section class="schedule" aria-labelledby="schedule-title">
      <p class="step" id="schedule-title">2 · SUPPORTED APPS</p>
      <table>
        <thead>
          <tr><th scope="col">App</th><th scope="col">Read</th><th scope="col">Write</th></tr>
        </thead>
        <tbody>
          {#each apps as app}
            <tr><th scope="row">{app.name}</th><td>{app.read}</td><td>{app.write}</td></tr>
          {/each}
        </tbody>
      </table>
    </section>

    <aside class="stackmat" aria-label="Format version">
      <span class="segment">0:00.0{FORMAT_VERSION}</span>
      <span class="label">FORMAT V{FORMAT_VERSION} · IN PROGRESS</span>
    </aside>
  </main>

  <footer>
    <span>Files are read in your browser. Nothing is uploaded.</span>
    <span class="muted">MIT license · Not affiliated with the WCA, csTimer, Twisty Timer or NexusTimer</span>
  </footer>
</div>

<style>
  .page {
    max-width: 1360px;
    margin: 0 auto;
    padding: var(--space-6) var(--space-10) var(--space-10);
    display: grid;
    gap: var(--space-8);
  }
  .form-head {
    display: flex;
    align-items: flex-end;
    gap: var(--space-5);
    padding-bottom: 14px;
    border-bottom: var(--border-heavy) solid var(--ink-strong);
  }
  .mark {
    display: grid;
    grid-template-columns: repeat(3, 8px);
    border: var(--border-box) solid var(--ink-strong);
    align-self: center;
  }
  .mark span {
    width: 8px;
    height: 8px;
    outline: 0.75px solid var(--ink-strong);
  }
  .mark .red {
    background: var(--judge-red);
  }
  .brand {
    font-weight: 800;
    font-size: 30px;
    line-height: 36px;
    letter-spacing: -0.01em;
  }
  .form-no {
    font-family: var(--font-mono);
    font-size: 12px;
    color: var(--ink-muted);
  }
  nav {
    margin-left: auto;
    display: flex;
    gap: var(--space-6);
    font-weight: 500;
  }
  nav a {
    text-decoration: none;
  }
  nav a:hover {
    text-decoration: underline;
  }
  main {
    display: grid;
    grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr) 300px;
    gap: var(--space-8);
    align-items: start;
  }
  .step {
    font-family: var(--font-mono);
    font-weight: 600;
    font-size: 11px;
    letter-spacing: 0.08em;
    color: var(--judge-red);
    margin: 0 0 var(--space-3);
  }
  h1 {
    font-weight: 800;
    font-size: 44px;
    line-height: 48px;
    letter-spacing: -0.01em;
    margin: 0 0 var(--space-4);
  }
  .lead {
    max-width: 52ch;
    color: var(--ink-muted);
    margin: 0 0 var(--space-6);
  }
  .button {
    display: inline-block;
    background: var(--ink-strong);
    color: var(--paper-base);
    font-weight: 800;
    font-size: 16px;
    padding: var(--space-3) 18px;
    text-decoration: none;
  }
  .button:hover {
    background: var(--judge-red);
  }
  table {
    width: 100%;
    border-collapse: collapse;
    border: var(--border-box) solid var(--ink-strong);
  }
  thead th {
    background: var(--ink-strong);
    color: var(--paper-base);
    font-family: var(--font-mono);
    font-weight: 600;
    font-size: 10px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    text-align: left;
    padding: var(--space-2) var(--space-3);
  }
  tbody th,
  td {
    border-top: var(--border-rule) solid var(--ink-strong);
    padding: var(--space-3);
    text-align: left;
  }
  tbody th {
    font-weight: 800;
  }
  td {
    font-family: var(--font-mono);
    border-left: var(--border-rule) solid var(--ink-strong);
  }
  .stackmat {
    background: var(--stackmat-body);
    border-radius: var(--radius-lcd);
    padding: var(--space-3) var(--space-4);
    display: grid;
    gap: 2px;
  }
  .segment {
    font-family: var(--font-segment);
    font-weight: 900;
    font-size: 44px;
    line-height: 48px;
    color: var(--stackmat-segment);
  }
  .label {
    font-family: var(--font-mono);
    font-size: 10px;
    letter-spacing: 0.08em;
    color: var(--stackmat-label);
  }
  footer {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2) var(--space-6);
    justify-content: space-between;
    padding-top: 14px;
    border-top: var(--border-rule) solid var(--ink-strong);
    font-size: 12px;
  }
  .muted {
    color: var(--ink-muted);
  }
  @media (max-width: 960px) {
    .page {
      padding: var(--space-4);
    }
    .form-no {
      display: none;
    }
    main {
      grid-template-columns: 1fr;
    }
    h1 {
      font-size: 32px;
      line-height: 36px;
    }
  }
</style>