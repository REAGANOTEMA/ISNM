<?php /* FRONTEND-SPA-REDIRECT: legacy PHP frontend preserved below; public users go to React SPA. */
if (!isset($_GET['legacy'])) {
    $script = str_replace('\\','/', $_SERVER['SCRIPT_NAME'] ?? '/index.php');
    $base = rtrim(str_replace('\\','/', dirname($script)), '/');
    $app = ($base === '' || $base === '.') ? '/app/' : $base . '/app/';
    $target = rtrim($app,'/') . '/donate';
    header('Location: ' . $target, true, 302);
    exit;
}
?>
<?php
if (session_status() === PHP_SESSION_NONE) session_start();
if (empty($_SESSION['csrf_token'])) $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
include('shared/_header.php');
?>


  <main>
    <!-- Enhanced Page Header -->
    <section class="page-header page-header-bg" style="background-image: url('images/students-in-class.jpg');">
      <div class="decor-shape decor-shape-1"></div>
      <div class="decor-shape decor-shape-2"></div>
      <div class="container">
        <div class="row">
          <div class="col-lg-12 text-center">
            <h1 class="page-title">Support ISNM</h1>
            <p class="page-subtitle">Help us train the next generation of healthcare professionals</p>
          </div>
        </div>
      </div>
    </section>

    <nav aria-label="breadcrumb" class="container mt-3">
      <ol class="breadcrumb">
        <li class="breadcrumb-item"><a href="index.php"><i class="fas fa-home"></i> Home</a></li>
        <li class="breadcrumb-item active" aria-current="page">Donate</li>
      </ol>
    </nav>

    <!-- Enhanced Donation Overview -->
    <section class="donation-overview py-5 animate-on-scroll">
      <div class="container">
        <div class="row">
          <div class="col-lg-12 text-center mb-5">
            <span class="tag tag-gold"><i class="fas fa-hand-holding-heart"></i> Support Us</span>
            <h2 class="section-title">Make a Difference</h2>
            <div class="section-divider section-divider-center"></div>
            <p class="section-subtitle">Your generous support helps us provide quality healthcare education and improve our facilities</p>
          </div>
        </div>
        
        <div class="row align-items-center">
          <div class="col-lg-6">
            <div class="donation-content content-section">
              <h3>Why Support ISNM?</h3>
              <p>Iganga School of Nursing and Midwifery is committed to producing world class healthcare professionals who serve communities across Uganda and beyond. Your donation helps us:</p>
              
              <div class="impact-list">
                <div class="impact-item stripe-featured animate-on-scroll animate-delay-1">
                  <div class="impact-icon">
                    <i class="fas fa-graduation-cap"></i>
                  </div>
                  <div class="impact-text">
                    <h4>Quality Education</h4>
                    <p>Provide modern teaching resources and technology for effective learning</p>
                  </div>
                </div>
                
                <div class="impact-item animate-on-scroll animate-delay-2">
                  <div class="impact-icon">
                    <i class="fas fa-hospital"></i>
                  </div>
                  <div class="impact-text">
                    <h4>Clinical Training</h4>
                    <p>Support practical training at major hospitals and healthcare facilities</p>
                  </div>
                </div>
                
                <div class="impact-item animate-on-scroll animate-delay-3">
                  <div class="impact-icon">
                    <i class="fas fa-laptop"></i>
                  </div>
                  <div class="impact-text">
                    <h4>Technology Infrastructure</h4>
                    <p>Enhance computer labs and digital learning resources</p>
                  </div>
                </div>
                
                <div class="impact-item stripe-featured animate-on-scroll animate-delay-4">
                  <div class="impact-icon">
                    <i class="fas fa-user-graduate"></i>
                  </div>
                  <div class="impact-text">
                    <h4>Student Support</h4>
                    <p>Provide scholarships and financial assistance to deserving students</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div class="col-lg-6">
            <div class="donation-image">
              <img src="images/students-in-class.jpg" alt="Students Learning" class="img-fluid rounded-3">
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Donation Options -->
    <section class="donation-options py-5 animate-on-scroll">
      <div class="container">
        <div class="row">
          <div class="col-lg-12 text-center mb-5">
            <span class="tag tag-gold"><i class="fas fa-gift"></i> Ways to Give</span>
            <h2 class="section-title">Ways to Give</h2>
            <div class="section-divider section-divider-center"></div>
            <p class="section-subtitle">Choose how you'd like to support our mission</p>
          </div>
        </div>
        
        <div class="row g-4">
          <div class="col-lg-4">
            <div class="donation-card animate-on-scroll animate-delay-1" data-card="one-time">
              <div class="donation-icon">
                <i class="fas fa-hand-holding-heart"></i>
              </div>
              <h3>One Time Donation</h3>
              <p>Make a single donation to support our immediate needs and ongoing programs</p>
              <ul class="donation-amounts">
                <li><span class="amount">UGX 50,000</span><span class="amount-desc">Supports student learning materials</span></li>
                <li><span class="amount">UGX 100,000</span><span class="amount-desc">Funds clinical training equipment</span></li>
                <li><span class="amount">UGX 500,000</span><span class="amount-desc">Supports library resources</span></li>
                <li><span class="amount">UGX 1,000,000</span><span class="amount-desc">Funds technology upgrades</span></li>
              </ul>
              <button class="btn-3d btn-yellow" onclick="showDonationForm('one-time')"><span class="shine"></span>Donate Now</button>
            </div>
          </div>
          
          <div class="col-lg-4">
            <div class="donation-card animate-on-scroll animate-delay-2" data-card="monthly">
              <div class="donation-icon">
                <i class="fas fa-sync-alt"></i>
              </div>
              <h3>Monthly Giving</h3>
              <p>Provide sustained support through monthly contributions</p>
              <ul class="donation-amounts">
                <li><span class="amount">UGX 25,000<span class="period">/month</span></span><span class="amount-desc">Student meal support</span></li>
                <li><span class="amount">UGX 50,000<span class="period">/month</span></span><span class="amount-desc">Textbook fund</span></li>
                <li><span class="amount">UGX 100,000<span class="period">/month</span></span><span class="amount-desc">Technology maintenance</span></li>
                <li><span class="amount">UGX 200,000<span class="period">/month</span></span><span class="amount-desc">Scholarship fund</span></li>
              </ul>
              <button class="btn-3d btn-yellow" onclick="showDonationForm('monthly')"><span class="shine"></span>Give Monthly</button>
            </div>
          </div>
          
          <div class="col-lg-4">
            <div class="donation-card animate-on-scroll animate-delay-3" data-card="scholarship">
              <div class="donation-icon">
                <i class="fas fa-award"></i>
              </div>
              <h3>Scholarship Fund</h3>
              <p>Support deserving students who cannot afford tuition fees</p>
              <ul class="donation-amounts">
                <li><span class="amount">UGX 500,000</span><span class="amount-desc">Partial scholarship</span></li>
                <li><span class="amount">UGX 1,000,000</span><span class="amount-desc">Half scholarship</span></li>
                <li><span class="amount">UGX 2,000,000</span><span class="amount-desc">Full semester</span></li>
                <li><span class="amount highlight">UGX 4,000,000</span><span class="amount-desc">Full year scholarship</span></li>
              </ul>
              <button class="btn-3d btn-yellow" onclick="showDonationForm('scholarship')"><span class="shine"></span>Fund Scholarship</button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Specific Projects -->
    <section class="projects-section py-5 animate-on-scroll">
      <div class="container">
        <div class="row">
          <div class="col-lg-12 text-center mb-5">
            <span class="tag tag-gold"><i class="fas fa-hammer"></i> Specific Projects</span>
            <h2 class="section-title">Support Specific Projects</h2>
            <div class="section-divider section-divider-center"></div>
            <p class="section-subtitle">Fund our priority development initiatives</p>
          </div>
        </div>
        
        <div class="row g-4">
          <div class="col-lg-6">
            <div class="project-card animate-on-scroll animate-delay-1">
              <div class="project-image">
                <img src="images/revision-library.jpg" alt="Library" class="img-fluid">
              </div>
              <div class="project-content">
                <h3>Modern Library Development</h3>
                <p>Help us build and equip a modern library with current medical texts, research databases, and study spaces for our students.</p>
                <div class="project-progress">
                  <div class="progress-info">
                    <span>Goal: UGX 50,000,000</span>
                    <span>Raised: UGX 15,000,000</span>
                  </div>
                  <div class="progress">
                    <div class="progress-bar" style="width: 30%"></div>
                  </div>
                  <span class="progress-percentage">30% Complete</span>
                </div>
                <button class="btn-3d btn-blue btn-3d-sm" onclick="showDonationForm('project', 'library')"><span class="shine"></span>Support This Project</button>
              </div>
            </div>
          </div>
          
          <div class="col-lg-6">
            <div class="project-card animate-on-scroll animate-delay-2">
              <div class="project-image">
                <img src="images/computer-students.jpeg" alt="Computer Lab" class="img-fluid">
              </div>
              <div class="project-content">
                <h3>Computer Lab Enhancement</h3>
                <p>Upgrade our computer lab with modern systems, high speed internet, and educational software to enhance digital learning.</p>
                <div class="project-progress">
                  <div class="progress-info">
                    <span>Goal: UGX 30,000,000</span>
                    <span>Raised: UGX 8,000,000</span>
                  </div>
                  <div class="progress">
                    <div class="progress-bar" style="width: 27%"></div>
                  </div>
                  <span class="progress-percentage">27% Complete</span>
                </div>
                <button class="btn-3d btn-blue btn-3d-sm" onclick="showDonationForm('project', 'computer-lab')"><span class="shine"></span>Support This Project</button>
              </div>
            </div>
          </div>
          
          <div class="col-lg-6">
            <div class="project-card animate-on-scroll animate-delay-3">
              <div class="project-image">
                <img src="images/skills-lab-nurses.jpeg" alt="Skills Lab" class="img-fluid">
              </div>
              <div class="project-content">
                <h3>Skills Laboratory Equipment</h3>
                <p>Equip our nursing and midwifery skills labs with modern mannequins, simulation equipment, and training supplies.</p>
                <div class="project-progress">
                  <div class="progress-info">
                    <span>Goal: UGX 40,000,000</span>
                    <span>Raised: UGX 5,000,000</span>
                  </div>
                  <div class="progress">
                    <div class="progress-bar" style="width: 12.5%"></div>
                  </div>
                  <span class="progress-percentage">12.5% Complete</span>
                </div>
                <button class="btn-3d btn-blue btn-3d-sm" onclick="showDonationForm('project', 'skills-lab')"><span class="shine"></span>Support This Project</button>
              </div>
            </div>
          </div>
          
          <div class="col-lg-6">
            <div class="project-card stripe-featured animate-on-scroll animate-delay-4">
              <div class="project-image">
                <img src="images/diploma-hostel.jpg" alt="Student Hostel" class="img-fluid">
              </div>
              <div class="project-content">
                <h3>Student Hostel Construction</h3>
                <p>Help us complete the construction of a modern girls' hostel to provide safe and comfortable accommodation for our students.</p>
                <div class="project-progress">
                  <div class="progress-info">
                    <span>Goal: UGX 200,000,000</span>
                    <span>Raised: UGX 50,000,000</span>
                  </div>
                  <div class="progress">
                    <div class="progress-bar" style="width: 25%"></div>
                  </div>
                  <span class="progress-percentage">25% Complete</span>
                </div>
                <button class="btn-3d btn-blue btn-3d-sm" onclick="showDonationForm('project', 'hostel')"><span class="shine"></span>Support This Project</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Enhanced Donation Form Modal -->
    <div class="modal fade" id="donationModal" tabindex="-1">
      <div class="modal-dialog modal-xl">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Make Your Donation</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <form id="donationForm" method="POST" action="process-donation.php">
              <input type="hidden" name="csrf_token" value="<?= htmlspecialchars($_SESSION['csrf_token']) ?>">
              <!-- Personal Information -->
              <div class="row mb-4">
                <div class="col-12">
                  <h4 class="mb-3"><i class="fas fa-user me-2"></i>Personal Information</h4>
                </div>
                <div class="col-md-6">
                  <label for="donorName" class="form-label">Full Name *</label>
                  <input type="text" class="form-control" id="donorName" name="donorName" placeholder="Enter your full name" required>
                </div>
                <div class="col-md-6">
                  <label for="donorEmail" class="form-label">Email Address *</label>
                  <input type="email" class="form-control" id="donorEmail" name="donorEmail" placeholder="your.email@example.com" required>
                </div>
                <div class="col-md-6">
                  <label for="donorPhone" class="form-label">Phone Number *</label>
                  <input type="tel" class="form-control" id="donorPhone" name="donorPhone" placeholder="+256 7XX XXX XXX" required>
                </div>
                <div class="col-md-6">
                  <label for="donorAddress" class="form-label">Address (Optional)</label>
                  <input type="text" class="form-control" id="donorAddress" name="donorAddress" placeholder="Your address">
                </div>
              </div>

              <!-- Donation Details -->
              <div class="row mb-4">
                <div class="col-12">
                  <h4 class="mb-3"><i class="fas fa-hand-holding-heart me-2"></i>Donation Details</h4>
                </div>
                <div class="col-md-6">
                  <label for="donationType" class="form-label">Donation Type *</label>
                  <select class="form-control" id="donationType" name="donationType" required>
                    <option value="">Select Type</option>
                    <option value="one-time">One Time Donation</option>
                    <option value="monthly">Monthly Giving</option>
                    <option value="scholarship">Scholarship Fund</option>
                    <option value="project">Specific Project</option>
                  </select>
                </div>
                <div class="col-md-6">
                  <label for="donationAmount" class="form-label">Amount (UGX) *</label>
                  <input type="number" class="form-control" id="donationAmount" name="amount" min="1000" placeholder="e.g. 100000" required>
                </div>
                <div class="col-12 mt-3">
                  <div class="alert alert-info mb-0">
                    <i class="fas fa-hashtag me-1"></i> Your Donation Reference: <strong id="donationReference"></strong>
                    <small class="d-block mt-1">Use this reference as payment narrative when transferring.</small>
                  </div>
                </div>
                <div class="col-12">
                  <label for="donationPurpose" class="form-label">Purpose (Optional)</label>
                  <select class="form-control" id="donationPurpose" name="purpose">
                    <option value="">General Support</option>
                    <option value="library">Library Development</option>
                    <option value="computer-lab">Computer Lab Enhancement</option>
                    <option value="skills-lab">Skills Laboratory Equipment</option>
                    <option value="hostel">Student Hostel Construction</option>
                    <option value="scholarship">Student Scholarship</option>
                    <option value="infrastructure">Infrastructure Development</option>
                  </select>
                </div>
                <div class="col-12">
                  <label for="donorMessage" class="form-label">Message (Optional)</label>
                  <textarea class="form-control" id="donorMessage" name="notes" rows="3" placeholder="Any message or special instructions..."></textarea>
                </div>
                <div class="col-12">
                  <div class="form-check">
                    <input class="form-check-input" type="checkbox" id="anonymousDonation" name="anonymous">
                    <label class="form-check-label" for="anonymousDonation">
                      Make this donation anonymous
                    </label>
                  </div>
                </div>
                <input type="hidden" id="donationReferenceInput" name="donationReference" value="">
              </div>

              <!-- Payment Method Selection -->
              <div class="row mb-4">
                <div class="col-12">
                  <h4 class="mb-3"><i class="fas fa-credit-card me-2"></i>Payment Method *</h4>
                  <p class="text-muted">Choose your preferred payment method. Card and mobile money options are securely processed through PesaPal.</p>
                </div>
                <div class="col-12">
                  <div class="payment-methods">
                    <div class="payment-method-card selected" data-method="pesapal" onclick="selectPaymentMethod('pesapal')">
                      <i class="fas fa-shield-alt" style="color:#1a5276"></i>
                      <span>PesaPal</span>
                      <small class="d-block text-muted" style="font-size:11px;margin-top:4px;">Cards &amp; Mobile Money</small>
                    </div>
                    <div class="payment-method-card" data-method="bank-transfer" onclick="selectPaymentMethod('bank-transfer')">
                      <i class="fas fa-university"></i>
                      <span>Bank Transfer</span>
                    </div>
                  </div>
                  <input type="hidden" id="selectedPaymentMethod" name="paymentMethod" value="pesapal" required>

                  <div id="pesapalSupported" class="pesapal-supported mt-3">
                    <div class="pesapal-supported__label"><i class="fas fa-lock me-1"></i> Supported via PesaPal</div>
                    <div class="pesapal-supported__icons">
                      <span class="pay-brand" title="Visa"><i class="fab fa-cc-visa"></i> Visa</span>
                      <span class="pay-brand" title="Mastercard"><i class="fab fa-cc-mastercard"></i> Mastercard</span>
                      <span class="pay-brand" title="MTN Mobile Money"><i class="fas fa-mobile-alt"></i> MTN MoMo</span>
                      <span class="pay-brand" title="Airtel Money"><i class="fas fa-mobile-alt"></i> Airtel Money</span>
                    </div>
                    <p class="text-muted small mb-0 mt-2">Youâ€™ll be redirected to PesaPalâ€™s secure checkout to complete payment using your preferred option.</p>
                  </div>

                  <style>
                    .pesapal-supported{background:#f6fbff;border:1px solid #d7e8f7;border-radius:12px;padding:14px 16px}
                    .pesapal-supported__label{font-weight:700;color:#123a63;margin-bottom:10px;font-size:.9rem}
                    .pesapal-supported__icons{display:flex;flex-wrap:wrap;gap:10px 14px;align-items:center}
                    .pay-brand{display:inline-flex;align-items:center;gap:8px;padding:8px 12px;border-radius:10px;background:#fff;border:1px solid #e6edf3;font-weight:600;color:#243b53;box-shadow:0 2px 6px rgba(16,24,40,.04)}
                    .pay-brand .fa-cc-visa{color:#1a1f71;font-size:1.3rem}
                    .pay-brand .fa-cc-mastercard{color:#eb001b;font-size:1.3rem}
                    .pay-brand .fa-mobile-alt{color:#1a7f37;font-size:1.05rem}
                    .payment-method-card.selected{border-color:#1a5276 !important; box-shadow:0 0 0 2px rgba(26,82,118,.12), 0 8px 20px rgba(16,24,40,.08)}
                    .payment-method-card{cursor:pointer;transition:all .2s ease}
                    .payment-method-card:hover{transform:translateY(-2px)}
                  </style>
                </div>
              </div>

              <!-- Credit Card Details (Hidden by default) -->
              <div id="creditCardDetails" class="row mb-4" style="display: none;">
                <div class="col-12">
                  <h4 class="mb-3"><i class="fas fa-credit-card me-2"></i>Credit Card Information</h4>
                </div>
                <div class="col-md-6">
                  <label for="cardNumber" class="form-label">Card Number *</label>
                  <input type="text" class="form-control" id="cardNumber" name="cardNumber" placeholder="1234 5678 9012 3456" maxlength="19">
                </div>
                <div class="col-md-6">
                  <label for="cardName" class="form-label">Name on Card *</label>
                  <input type="text" class="form-control" id="cardName" name="cardName" placeholder="John Doe">
                </div>
                <div class="col-md-4">
                  <label for="expiryDate" class="form-label">Expiry Date *</label>
                  <input type="text" class="form-control" id="expiryDate" name="expiryDate" placeholder="MM/YY" maxlength="5">
                </div>
                <div class="col-md-4">
                  <label for="cvv" class="form-label">CVV *</label>
                  <input type="text" class="form-control" id="cvv" name="cvv" placeholder="123" maxlength="4">
                </div>
                <div class="col-md-4">
                  <label for="billingZip" class="form-label">Billing ZIP *</label>
                  <input type="text" class="form-control" id="billingZip" name="billingZip" placeholder="12345">
                </div>
              </div>

              <!-- Mobile Money Details (Hidden by default) -->
              <div id="mobileMoneyDetails" class="row mb-4" style="display: none;">
                <div class="col-12">
                  <h4 class="mb-3"><i class="fas fa-mobile-alt me-2"></i>Mobile Money Information</h4>
                </div>
                <div class="col-md-6">
                  <label for="mobileProvider" class="form-label">Mobile Provider *</label>
                  <select class="form-control" id="mobileProvider" name="mobileProvider">
                    <option value="">Select Provider</option>
                    <option value="mtn">MTN Mobile Money</option>
                    <option value="airtel">Airtel Money</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div class="col-md-6">
                  <label for="mobileNumber" class="form-label">Mobile Number *</label>
                  <input type="tel" class="form-control" id="mobileNumber" name="mobileNumber" placeholder="+256 7XX XXX XXX">
                </div>
                <div class="col-12">
                  <div class="alert alert-info">
                    <i class="fas fa-info-circle me-2"></i>
                    You will receive a prompt on your mobile phone to complete the payment.
                  </div>
                </div>
              </div>

              <!-- Bank Transfer Details (Hidden by default) -->
              <div id="bankTransferDetails" class="row mb-4" style="display: none;">
                <div class="col-12">
                  <h4 class="mb-3"><i class="fas fa-university me-2"></i>Bank Transfer Information</h4>
                </div>
                <?php
                $bankAccounts = [
                    'stanbic' => ['name' => 'Stanbic Bank Uganda', 'logo' => 'images/stanbic-logo.jpg', 'account' => '9030001234567', 'swift' => 'SBICUGKX'],
                    'centenary' => ['name' => 'Centenary Bank', 'logo' => 'images/centenary-logo.jpg', 'account' => '3210009876', 'swift' => 'CERBUGKA'],
                    'equity' => ['name' => 'Equity Bank', 'logo' => 'images/equity_logo.png', 'account' => '5010004567', 'swift' => 'EQBLUGKA'],
                    'pearl' => ['name' => 'Pearl Bank', 'logo' => 'images/pearl-logo.png', 'account' => '7120003456', 'swift' => 'PRBLUGKA'],
                    'uba' => ['name' => 'UBA Bank', 'logo' => 'images/uba-bank-logo.png', 'account' => '6010002345', 'swift' => 'UBAFUGKA'],
                ];
                foreach ($bankAccounts as $key => $bank): ?>
                <div class="col-md-6 mb-3">
                  <div class="card border h-100">
                    <div class="card-body d-flex align-items-center gap-3">
                      <img src="<?= htmlspecialchars($bank['logo']) ?>" alt="<?= htmlspecialchars($bank['name']) ?> logo" class="img-fluid" style="height: 40px; width: auto; object-fit: contain; border-radius: 4px;">
                      <div>
                        <h6 class="fw-bold mb-1"><?= htmlspecialchars($bank['name']) ?></h6>
                        <small class="text-muted d-block">Account: <?= htmlspecialchars($bank['account']) ?></small>
                        <small class="text-muted d-block">SWIFT: <?= htmlspecialchars($bank['swift']) ?></small>
                      </div>
                    </div>
                  </div>
                </div>
                <?php endforeach; ?>
                <div class="col-12">
                  <div class="alert alert-info mb-0">
                    <i class="fas fa-info-circle me-1"></i> Please use your donation reference as the payment narrative. After transfer, visit <a href="https://igangaschoolofnursingandmidwifery.ac.ug">our portal</a> to confirm.
                  </div>
                </div>
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn-3d btn-red" data-bs-dismiss="modal"><span class="shine"></span>Cancel</button>
            <button type="button" class="btn-3d btn-yellow" onclick="processDonation()">
              <i class="fas fa-lock me-2"></i><span class="shine"></span>Process Donation
            </button>
          </div>
        </div>
      </div>
    </div>

  </main>

  <script>
    // Generate unique donation reference
    function generateDonationReference() {
      const timestamp = Date.now();
      const random = Math.floor(Math.random() * 1000);
      return `DON-${timestamp}-${random}`;
    }

    // Show donation form with type
    function showDonationForm(type, purpose) {
      console.log('Opening donation form for type:', type, 'purpose:', purpose);
      
      // Set donation type
      const donationTypeField = document.getElementById('donationType');
      if (donationTypeField) {
        donationTypeField.value = type;
      }
      
      // Set donation purpose
      const purposeField = document.getElementById('donationPurpose');
      if (purposeField && purpose) {
        purposeField.value = purpose;
      } else if (purposeField) {
        purposeField.value = '';
      }
      
      // Generate and set reference
      const referenceField = document.getElementById('donationReference');
      const referenceInput = document.getElementById('donationReferenceInput');
      const reference = generateDonationReference();
      if (referenceField) {
        referenceField.textContent = reference;
      }
      if (referenceInput) {
        referenceInput.value = reference;
      }
      
      // Reset payment method selection (default to PesaPal)
      document.querySelectorAll('.payment-method-card').forEach(card => {
        card.classList.toggle('selected', card.getAttribute('data-method') === 'pesapal');
      });
      const selectedMethodField = document.getElementById('selectedPaymentMethod');
      if (selectedMethodField) selectedMethodField.value = 'pesapal';
      
      // Hide manual detail sections; PesaPal handles card/mobile money on secure checkout
      const creditCardSection = document.getElementById('creditCardDetails');
      const mobileMoneySection = document.getElementById('mobileMoneyDetails');
      const bankTransferSection = document.getElementById('bankTransferDetails');
      const pesapalSupported = document.getElementById('pesapalSupported');
      if (creditCardSection) creditCardSection.style.display = 'none';
      if (mobileMoneySection) mobileMoneySection.style.display = 'none';
      if (bankTransferSection) bankTransferSection.style.display = 'none';
      if (pesapalSupported) pesapalSupported.style.display = 'block';
      
      // Show modal with multiple methods for compatibility
      const modalElement = document.getElementById('donationModal');
      if (modalElement) {
        // Method 1: Bootstrap Modal
        try {
          const modal = new bootstrap.Modal(modalElement);
          modal.show();
          console.log('Bootstrap modal shown');
        } catch (e) {
          console.log('Bootstrap modal failed:', e);
          
          // Method 2: Manual show
          modalElement.classList.add('show');
          modalElement.style.display = 'block';
          document.body.classList.add('modal-open');
          
          // Create backdrop
          const backdrop = document.createElement('div');
          backdrop.className = 'modal-backdrop show';
          backdrop.style.display = 'block';
          document.body.appendChild(backdrop);
          
          console.log('Manual modal shown');
        }
      } else {
        console.error('Modal element not found');
      }
    }

    // Select payment method
    function selectPaymentMethod(method) {
      document.querySelectorAll('.payment-method-card').forEach(card => card.classList.remove('selected'));
      const picked = document.querySelector('[data-method="' + method + '"]');
      if (picked) picked.classList.add('selected');
      const field = document.getElementById('selectedPaymentMethod');
      if (field) field.value = method;

      const creditCardSection = document.getElementById('creditCardDetails');
      const mobileMoneySection = document.getElementById('mobileMoneyDetails');
      const bankTransferSection = document.getElementById('bankTransferDetails');
      const pesapalSupported = document.getElementById('pesapalSupported');
      if (creditCardSection) creditCardSection.style.display = 'none';
      if (mobileMoneySection) mobileMoneySection.style.display = 'none';
      if (bankTransferSection) bankTransferSection.style.display = (method === 'bank-transfer') ? 'block' : 'none';
      if (pesapalSupported) pesapalSupported.style.display = (method === 'pesapal') ? 'block' : 'none';
    }

    // Format card number
    function formatCardNumber(value) {
      const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
      const matches = v.match(/\d{4}/g);
      return matches ? matches.join(' ') : v;
    }

    // Format expiry date
    function formatExpiryDate(value) {
      const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
      if (v.length >= 2) {
        return v.slice(0, 2) + '/' + v.slice(2, 4);
      }
      return v;
    }

    // Validate credit card
    function validateCreditCard() {
      const cardNumber = document.getElementById('cardNumber').value.replace(/\s/g, '');
      const expiryDate = document.getElementById('expiryDate').value;
      const cvv = document.getElementById('cvv').value;
      const billingZip = document.getElementById('billingZip').value;
      
      // Basic validation
      if (cardNumber.length < 13 || cardNumber.length > 19) {
        alert('Please enter a valid card number');
        return false;
      }
      
      if (!expiryDate.match(/^\d{2}\/\d{2}$/)) {
        alert('Please enter a valid expiry date (MM/YY)');
        return false;
      }
      
      if (cvv.length < 3 || cvv.length > 4) {
        alert('Please enter a valid CVV');
        return false;
      }
      
      if (!billingZip.match(/^\d{5}$/)) {
        alert('Please enter a valid ZIP code');
        return false;
      }
      
      return true;
    }

    // Validate mobile money
    function validateMobileMoney() {
      const provider = document.getElementById('mobileProvider').value;
      const mobileNumber = document.getElementById('mobileNumber').value;
      
      if (!provider) {
        alert('Please select a mobile provider');
        return false;
      }
      
      if (!mobileNumber.match(/^\+256\s?7\d{2}\s?\d{3}\s?\d{3}$/)) {
        alert('Please enter a valid Ugandan mobile number (+256 7XX XXX XXX)');
        return false;
      }
      
      return true;
    }

    // Process donation
    function processDonation() {
      const form = document.getElementById('donationForm');
      const submitBtn = document.querySelector('.modal-footer .btn-yellow');
      
      // Basic validation
      const requiredFields = form.querySelectorAll('[required]');
      let isValid = true;
      
      requiredFields.forEach(field => {
        if (!field.value.trim()) {
          isValid = false;
          field.classList.add('is-invalid');
        } else {
          field.classList.remove('is-invalid');
        }
      });
      
      if (!isValid) {
        alert('Please fill in all required fields');
        return;
      }
      
      // Check if payment method is selected
      const selectedMethod = document.getElementById('selectedPaymentMethod').value;
      if (!selectedMethod) {
        alert('Please select a payment method');
        return;
      }
      
      // PesaPal handles card/mobile money details on its secure hosted checkout.
      
      // Show processing message
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
      
      // PesaPal: redirect to secure hosted checkout (card/mobile money handled by PesaPal)
      if (selectedMethod === 'pesapal') {
        const params = new URLSearchParams();
        params.set('provider', 'pesapal');
        params.set('for', 'donation');
        params.set('amount', (document.getElementById('donationAmount').value || '').trim());
        params.set('name', (document.getElementById('donorName').value || '').trim());
        params.set('email', (document.getElementById('donorEmail').value || '').trim());
        params.set('phone', (document.getElementById('donorPhone').value || '').trim());
        params.set('purpose', (document.getElementById('donationPurpose').value || 'General Donation').trim());
        params.set('ref', (document.getElementById('donationReferenceInput').value || '').trim());
        window.location.href = 'payment_gateway/checkout.php?' + params.toString();
        return;
      }

      // Build FormData from the form (bank transfer / manual)
      const formData = new FormData(form);
      formData.set('paymentMethod', selectedMethod);
      formData.set('anonymous', document.getElementById('anonymousDonation').checked ? '1' : '0');
      
      // Send AJAX request to process-donation.php
      fetch('process-donation.php', {
        method: 'POST',
        headers: { 'X-Requested-With': 'XMLHttpRequest' },
        body: formData
      })
      .then(response => response.json())
      .then(data => {
        if (data.success) {
          let successMessage = 'Thank you for your donation!\n\n';
          successMessage += 'Reference: ' + (data.reference || 'N/A') + '\n';
          successMessage += 'Amount: UGX ' + parseInt(formData.get('amount')).toLocaleString() + '\n\n';
          successMessage += (data.message || 'Your donation has been recorded successfully.');
          successMessage += '\n\nThank you for supporting ISNM!';
          
          alert(successMessage);
          closeDonationModal();
        } else {
          alert('Donation Error: ' + (data.message || 'Something went wrong. Please try again.'));
        }
      })
      .catch(error => {
        console.error('Donation AJAX error:', error);
        alert('A network error occurred. Please check your connection and try again.');
      })
      .finally(() => {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fas fa-lock me-2"></i>Process Donation';
      });
    }

    // Close modal function
    function closeDonationModal() {
      const modalElement = document.getElementById('donationModal');
      if (modalElement) {
        // Remove show class
        modalElement.classList.remove('show');
        modalElement.style.display = 'none';
        document.body.classList.remove('modal-open');
        
        // Remove backdrop
        const backdrops = document.querySelectorAll('.modal-backdrop');
        backdrops.forEach(backdrop => backdrop.remove());
        
        // Reset form
        document.getElementById('donationForm').reset();
        if (typeof selectPaymentMethod === 'function') selectPaymentMethod('pesapal');
        const refInput = document.getElementById('donationReferenceInput');
        if (refInput) refInput.value = (window.makeDonationRef ? window.makeDonationRef() : refInput.value);
        
        console.log('Modal closed');
      }
    }

    // Add input formatting listeners
    document.addEventListener('DOMContentLoaded', function() {
      console.log('DOM loaded, setting up donation form');
      
      // Card number formatting
      const cardNumberInput = document.getElementById('cardNumber');
      if (cardNumberInput) {
        cardNumberInput.addEventListener('input', function(e) {
          e.target.value = formatCardNumber(e.target.value);
        });
      }
      
      // Expiry date formatting
      const expiryDateInput = document.getElementById('expiryDate');
      if (expiryDateInput) {
        expiryDateInput.addEventListener('input', function(e) {
          e.target.value = formatExpiryDate(e.target.value);
        });
      }
      
      // CVV input (numbers only)
      const cvvInput = document.getElementById('cvv');
      if (cvvInput) {
        cvvInput.addEventListener('input', function(e) {
          e.target.value = e.target.value.replace(/[^0-9]/g, '');
        });
      }
      
      // ZIP code input (numbers only)
      const zipInput = document.getElementById('billingZip');
      if (zipInput) {
        zipInput.addEventListener('input', function(e) {
          e.target.value = e.target.value.replace(/[^0-9]/g, '');
        });
      }
      
      // Ensure default payment method state
      selectPaymentMethod('pesapal');

      // Setup close buttons
      const closeButtons = document.querySelectorAll('[data-bs-dismiss="modal"]');
      closeButtons.forEach(button => {
        button.addEventListener('click', function(e) {
          e.preventDefault();
          closeDonationModal();
        });
      });
      
      // Close on backdrop click
      document.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal-backdrop')) {
          closeDonationModal();
        }
      });
      
      // Close on escape key
      document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
          const modal = document.getElementById('donationModal');
          if (modal && modal.classList.contains('show')) {
            closeDonationModal();
          }
        }
      });
    });
  </script>

  
  <?php include('shared/_footer.php'); ?>
