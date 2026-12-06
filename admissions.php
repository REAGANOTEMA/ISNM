<?php /* FRONTEND-SPA-REDIRECT: legacy PHP frontend preserved below; public users go to React SPA. */
if (!isset($_GET['legacy'])) {
    $script = str_replace('\\','/', $_SERVER['SCRIPT_NAME'] ?? '/index.php');
    $base = rtrim(str_replace('\\','/', dirname($script)), '/');
    $app = ($base === '' || $base === '.') ? '/app/' : $base . '/app/';
    $target = rtrim($app,'/') . '/admissions';
    header('Location: ' . $target, true, 302);
    exit;
}
?>
<?php
$pageTitle = 'Admissions | Iganga School of Nursing and Midwifery';
require_once 'includes/config_enhanced.php';
include_once 'includes/functions.php';
include_once 'shared/_header.php';
?>
<main>
  <section class="isnm-premium-hero" style="background-image: url('images/students-in-class.jpg');">
    <div class="isnm-premium-hero-inner">
      <span class="isnm-premium-eyebrow">Admissions</span>
      <h1 class="isnm-premium-title">Your calling begins here.</h1>
      <p class="isnm-premium-lead">A clear, supported route into nursing and midwifery education at Iganga School of Nursing and Midwifery.</p>
    </div>
  </section>

  <nav class="isnm-premium-crumbbar" aria-label="Breadcrumb">
    <div class="container">
      <ol class="breadcrumb">
        <li class="breadcrumb-item"><a href="index.php">Home</a></li>
        <li class="breadcrumb-item active" aria-current="page">Admissions</li>
      </ol>
    </div>
  </nav>

  <section class="isnm-premium-section">
    <div class="isnm-premium-container isnm-premium-intro">
      <div>
        <span class="isnm-premium-kicker">Start with purpose</span>
        <h2 class="isnm-premium-heading">An education shaped by service</h2>
        <p class="isnm-premium-copy">We welcome applicants who are ready to learn with discipline, care for others, and grow into competent healthcare professionals. Our admissions team guides you from your first enquiry through registration and orientation.</p>
        <p class="isnm-premium-copy">Review the pathways below, prepare your documents, and submit your application online. Where a requirement is unclear, contact the admissions office before you apply rather than guessing.</p>
      </div>
      <blockquote class="isnm-premium-quote">
        Chosen to serve, based on a disciplined mind for health action.
        <cite>ISNM Motto</cite>
      </blockquote>
    </div>
  </section>

  <section class="isnm-premium-section isnm-premium-section--tint">
    <div class="isnm-premium-container">
      <span class="isnm-premium-kicker">Before you apply</span>
      <h2 class="isnm-premium-heading">Entry requirements</h2>
      <p class="isnm-premium-copy">The exact academic thresholds for each programme are confirmed by the admissions office for the current intake. Use this list to prepare your documents and check the details that apply to you.</p>
      <div class="isnm-premium-grid">
        <div class="isnm-premium-card">
          <span class="isnm-premium-card__icon"><i class="fas fa-graduation-cap" aria-hidden="true"></i></span>
          <h3>Academic preparation</h3>
          <p>Completed secondary education with the science background required for your chosen programme. Bring your certificates and transcripts for verification.</p>
        </div>
        <div class="isnm-premium-card">
          <span class="isnm-premium-card__icon"><i class="fas fa-file-alt" aria-hidden="true"></i></span>
          <h3>Application record</h3>
          <p>A completed online application with accurate personal details, programme choice, and contact information that remains reachable.</p>
        </div>
        <div class="isnm-premium-card">
          <span class="isnm-premium-card__icon"><i class="fas fa-id-card" aria-hidden="true"></i></span>
          <h3>Identification</h3>
          <p>Valid identification and any documents requested for registration, such as birth certification or previous institutional records.</p>
        </div>
        <div class="isnm-premium-card">
          <span class="isnm-premium-card__icon"><i class="fas fa-heart" aria-hidden="true"></i></span>
          <h3>Fitness to practise</h3>
          <p>A commitment to professional conduct, respectful patient care, and the clinical placement expectations of the programme.</p>
        </div>
      </div>
      <div class="isnm-premium-accordion">
        <details>
          <summary>How are applications assessed?</summary>
          <p>Applications are reviewed for academic readiness, completeness of documentation, and alignment with the selected programme. The admissions office may request clarification or an interview before an offer is made.</p>
        </details>
        <details>
          <summary>When should I apply?</summary>
          <p>Applications are received ahead of each published intake. Intake dates, closing dates, and interview schedules are communicated by the admissions office; contact us early to confirm the current cycle.</p>
        </details>
        <details>
          <summary>Can I change my programme after applying?</summary>
          <p>Yes. Contact the admissions office before the review stage so your programme preference can be discussed and updated where a place is available.</p>
        </details>
      </div>
    </div>
  </section>

  <section class="isnm-premium-section">
    <div class="isnm-premium-container">
      <span class="isnm-premium-kicker">The process</span>
      <h2 class="isnm-premium-heading">Four steps to enrolment</h2>
      <div class="isnm-premium-split">
        <ol class="isnm-premium-steps">
          <li>
            <div>
              <h3>Explore your programme</h3>
              <p>Read about our nursing and midwifery pathways and speak with admissions about the programme that fits your goals.</p>
            </div>
          </li>
          <li>
            <div>
              <h3>Complete the online form</h3>
              <p>Submit the application form with accurate details and the documents requested for the current intake.</p>
            </div>
          </li>
          <li>
            <div>
              <h3>Review and verification</h3>
              <p>Our team checks your records and may invite you for a conversation before confirming eligibility.</p>
            </div>
          </li>
          <li>
            <div>
              <h3>Offer and registration</h3>
              <p>Successful applicants receive guidance on reporting, registration requirements, and orientation.</p>
            </div>
          </li>
        </ol>
        <div>
          <div class="isnm-premium-image-frame">
            <img src="images/graduates1.jpg" alt="ISNM graduates celebrating at their ceremony" loading="lazy">
          </div>
          <p class="isnm-premium-copy" style="margin-top:1.75rem">From first application to graduation, you are part of a community that values both competence and character.</p>
          <div class="isnm-premium-actions">
            <a class="isnm-premium-btn isnm-premium-btn--primary" href="programs.php"><i class="fas fa-graduation-cap" aria-hidden="true"></i> View Programs</a>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="isnm-premium-stats" aria-label="ISNM at a glance">
    <div class="isnm-premium-stats__item"><span class="isnm-premium-stats__value">15+</span><span class="isnm-premium-stats__label">Years of service</span></div>
    <div class="isnm-premium-stats__item"><span class="isnm-premium-stats__value">4</span><span class="isnm-premium-stats__label">Academic programmes</span></div>
    <div class="isnm-premium-stats__item"><span class="isnm-premium-stats__value">3000+</span><span class="isnm-premium-stats__label">Graduates</span></div>
    <div class="isnm-premium-stats__item"><span class="isnm-premium-stats__value">6</span><span class="isnm-premium-stats__label">Practicum sites</span></div>
  </section>

  <section class="isnm-premium-cta isnm-premium-home-cta">
    <div class="isnm-premium-container">
      <span class="isnm-premium-eyebrow">Take the next step</span>
      <h2 class="isnm-premium-heading">Begin your application today</h2>
      <p class="isnm-premium-copy">Have your documents ready and start the form. If you need guidance, the admissions office is only a message away.</p>
      <div class="isnm-premium-actions">
        <a class="isnm-premium-btn isnm-premium-btn--gold" href="application.php"><i class="fas fa-paper-plane" aria-hidden="true"></i> Apply Online</a>
        <a class="isnm-premium-btn isnm-premium-btn--outline" href="contact.php"><i class="fas fa-envelope" aria-hidden="true"></i> Ask Admissions</a>
      </div>
    </div>
  </section>
</main>

<?php include_once 'shared/_footer.php'; ?>

