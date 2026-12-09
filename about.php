<?php /* FRONTEND-SPA-REDIRECT: legacy PHP frontend preserved below; public users go to React SPA. */
if (!isset($_GET['legacy'])) {
    $script = str_replace('\\','/', $_SERVER['SCRIPT_NAME'] ?? '/index.php');
    $base = rtrim(str_replace('\\','/', dirname($script)), '/');
    $app = ($base === '' || $base === '.') ? '/app/' : $base . '/app/';
    $target = rtrim($app,'/') . '/about';
    header('Location: ' . $target, true, 302);
    exit;
}
?>
<?php include('shared/_header.php');?>

  <main>
    <!-- Page Header â€” Premium 3D with Background Image -->
    <section class="page-header page-header-bg animate-on-scroll" style="background-image: url('images/students-hero.jpg');">
      <div class="decor-shape decor-shape-1"></div>
      <div class="decor-shape decor-shape-2"></div>
      <div class="container">
        <div class="row">
          <div class="col-lg-12 text-center">
            <div class="tag tag-gold mb-3">
              <i class="fas fa-graduation-cap"></i> Est. 2009
            </div>
            <h1 class="page-title">About Iganga School of Nursing & Midwifery</h1>
            <p class="page-subtitle">Excellence in Healthcare Education Since 2009</p>
          </div>
        </div>
      </div>
    </section>

    <nav aria-label="breadcrumb" class="container mt-3">
      <ol class="breadcrumb">
        <li class="breadcrumb-item"><a href="index.php"><i class="fas fa-home"></i> Home</a></li>
        <li class="breadcrumb-item active" aria-current="page">About</li>
      </ol>
    </nav>

    <!-- Introduction Section -->
    <section class="intro-section py-5 animate-on-scroll">
      <div class="container">
        <div class="row align-items-center">
          <div class="col-lg-6">
            <div class="intro-content">
              <span class="tag tag-primary"><i class="fas fa-info-circle"></i> About Us</span>
              <h2 class="section-title">Introduction</h2>
              <div class="section-divider"></div>
              <p class="intro-text">
                Iganga School of Nursing and Midwifery is a private Nursing School registered by the Registrar of Companies as a Limited Liability Company. The school is also registered with the Ministry of Education & Sports (MOES) and Uganda Nurses and Midwives Council (UNMC).
              </p>
              <p class="intro-text">
                Since our establishment, we have been committed to producing world-class and competitive health workers through the use of modern teaching methods, technology, and research. Our mission is to have a healthy and disease-free community by providing quality healthcare education.
              </p>
            </div>
          </div>
          <div class="col-lg-6">
            <div class="intro-image-wrapper">
              <div class="intro-image">
                <img src="images/social-day-poster.jpg" alt="ISNM Campus" class="img-fluid">
              </div>
              <div class="intro-image-badge">
                <i class="fas fa-star me-1"></i> Since 2009
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Vision, Mission & Values Section -->
    <section class="vmv-section py-5 bg-light animate-on-scroll">
      <div class="container">
        <div class="row mb-5">
          <div class="col-lg-12 text-center">
            <div class="vmv-header-image">
              <img src="images/students.jpg" alt="Students Learning" class="img-fluid rounded-3">
              <div class="vmv-overlay">
                <div class="vmv-overlay-content">
                  <span class="vmv-overlay-tag"><i class="fas fa-graduation-cap"></i> Our Purpose</span>
                  <h2 class="vmv-overlay-title">Empowering Future Healthcare Leaders</h2>
                  <div class="vmv-overlay-divider"></div>
                  <p class="vmv-overlay-text">Building a healthier and disease-free community through excellence in nursing and midwifery education since 2009</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="row">
          <div class="col-lg-4">
            <div class="vmv-card vision animate-delay-1" style="cursor:pointer">
              <div class="vmv-card-bg"></div>
              <div class="vmv-icon">
                <i class="fas fa-eye"></i>
              </div>
              <h3>Vision</h3>
              <p>"To have a healthy and disease free community"</p>
            </div>
          </div>
          <div class="col-lg-4">
            <div class="vmv-card mission animate-delay-2" style="cursor:pointer">
              <div class="vmv-card-bg"></div>
              <div class="vmv-icon">
                <i class="fas fa-bullseye"></i>
              </div>
              <h3>Mission</h3>
              <p>"To produce world class and competitive health workers through the use of modern teaching methods, technology and research"</p>
            </div>
          </div>
          <div class="col-lg-4">
            <div class="vmv-card motto animate-delay-3" style="cursor:pointer">
              <div class="vmv-card-bg"></div>
              <div class="vmv-icon">
                <i class="fas fa-heart"></i>
              </div>
              <h3>Motto</h3>
              <p>"Chosen to serve"<br>
              <small>Based on a disciplined mind for a health action</small></p>
            </div>
          </div>
        </div>
        
        <!-- Core Values -->
        <div class="row mt-5">
          <div class="col-lg-12">
            <span class="tag tag-primary"><i class="fas fa-heart"></i> Our Values</span>
            <h2 class="section-title text-center">Core Values</h2>
            <div class="section-divider"></div>
            <div class="values-grid">
              <div class="value-item animate-delay-1">
                <i class="fas fa-balance-scale"></i>
                <h4>Good Governance</h4>
              </div>
              <div class="value-item animate-delay-2">
                <i class="fas fa-eye"></i>
                <h4>Transparency & Accountability</h4>
              </div>
              <div class="value-item animate-delay-3">
                <i class="fas fa-user-md"></i>
                <h4>Professionalism</h4>
              </div>
              <div class="value-item animate-delay-4">
                <i class="fas fa-users"></i>
                <h4>Teamwork</h4>
              </div>
              <div class="value-item animate-delay-5">
                <i class="fas fa-handshake"></i>
                <h4>Partnerships</h4>
              </div>
              <div class="value-item animate-delay-5">
                <i class="fas fa-globe"></i>
                <h4>Non Partisan</h4>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Decorative Section Separator -->
    <div class="section-separator text-center py-3" aria-hidden="true">
      <span class="separator-line"></span>
      <span class="separator-diamond"><i class="fas fa-gem"></i></span>
      <span class="separator-line"></span>
    </div>

    <!-- Governance Section -->
    <section class="governance-section py-5 animate-on-scroll">
      <div class="container">
        <div class="row">
          <div class="col-lg-12">
            <span class="tag tag-gold"><i class="fas fa-university"></i> Leadership</span>
            <h2 class="section-title">School Governance</h2>
            <div class="section-divider"></div>
            
            <!-- Board of Directors -->
            <div class="governance-level mb-5">
              <h3>Board of Directors</h3>
              <p>The school is owned by three (3) founding members who also constitute the Board of Directors. The Board performs the following functions:</p>
              <ul class="governance-functions">
                <li>Offer strategic direction to the school</li>
                <li>Mobilize resources for academic and development activities</li>
                <li>Ensure that there is a proper teaching and learning environment</li>
                <li>Recruitment, training and retention of appropriate human resource</li>
              </ul>
              
              <div class="board-members">
                <div class="member-card animate-delay-1">
                  <div class="member-deco-circle"></div>
                  <div class="member-deco-circle"></div>
                  <div class="member-image">
                    <img src="images/byawaka.JPG" alt="Mr. Baliddawa David Byawaka">
                  </div>
                  <div class="member-role-badge"><i class="fas fa-crown"></i> Chairman</div>
                  <div class="member-info">
                    <h4 class="member-name">Mr. Baliddawa David Byawaka</h4>
                    <p class="member-role">Chairman</p><p class="member-org">Board of Directors</p>
                  </div>
                </div>
                <div class="member-card animate-delay-2">
                  <div class="member-deco-circle"></div>
                  <div class="member-deco-circle"></div>
                  <div class="member-image">
                    <img src="images/mami.jpeg" alt="Mrs. Mercy Byawaka">
                  </div>
                  <div class="member-role-badge"><i class="fas fa-user-tie"></i> Director</div>
                  <div class="member-info">
                    <h4 class="member-name">Mrs. Mercy Byawaka</h4>
                    <p class="member-role">Member</p><p class="member-org">Board of Directors</p>
                  </div>
                </div>
                <div class="member-card animate-delay-3">
                  <div class="member-deco-circle"></div>
                  <div class="member-deco-circle"></div>
                  <div class="member-image">
                    <img src="images/stephen.JPG" alt="Dr. Banonya Stephen">
                  </div>
                  <div class="member-role-badge"><i class="fas fa-user-tie"></i> Director</div>
                  <div class="member-info">
                    <h4 class="member-name">Dr. Banonya Stephen</h4>
                    <p class="member-role">Member</p><p class="member-org">Board of Directors</p>
                  </div>
                </div>
              </div>
            </div>
        
            <!-- Board of Governors -->
            <div class="governance-level mb-5">
              <h3>Board of Governors</h3>
              <div class="governance-chair">
                <div class="chairman-deco"></div>
                <div class="chairman-deco"></div>
                <div class="chairman-image">
                  <img src="images/kigenyi.jpeg" alt="Mr. Naluwairo David Kigenyi">
                </div>
                <div class="chairman-badge"><i class="fas fa-star"></i> Chairman</div>
                <div class="chairman-info">
                  <h4>Mr. Naluwairo David Kigenyi</h4>
                  <p>Chairman Governing Council</p>
                </div>
              </div>
              <p>The school has an advisory (Board of Governors) with members representing several constituents. They include:</p>
              <ul class="governance-members">
                <li>Principal of ISNM who is Secretary to the council</li>
                <li>Staff representative of ISNM</li>
                <li>Representative of the parents</li>
                <li>2 Student representatives (i.e. male & female)</li>
                <li>Representative from a Health Institution (Busitema University)</li>
                <li>PNO of Iganga Hospital</li>
                <li>Medical Superintendent Iganga Hospital</li>
                <li>Religious leader</li>
                <li>An experienced Administrator who is Rtd CAO, Wakiso District</li>
                <li>Representative of the Board of Directors</li>
              </ul>
              <p>The Board of Governors meets twice in each semester to advise the directors on all matters of the school with emphasis on quality education, staff and student discipline.</p>
            </div>

            <!-- School Management -->
            <div class="governance-level">
              <h3>School Management</h3>
              <div class="management-section">
                <div class="row align-items-center">
                  <div class="col-lg-8">
                    <div class="management-leader">
                      <div class="leader-info">
                        <div class="leader-badge"><i class="fas fa-user-shield"></i> Principal</div>
                        <h4>Sr. Edith Mwebaza</h4>
                        <p>Principal of School</p>
                      </div>
                    </div>
                    <p>The Principal is responsible for the day to day running of the school assisted by the Deputy and other staff. The staff serves in various committees such as academic, disciplinary, welfare, health and sanitation. Staff meetings are held regularly.</p>
                    <p>The students have a democratically elected guild council for purposes of addressing student concerns, and liaising between the administration and the students.</p>
                  </div>
                  <div class="col-lg-4">
                    <div class="principal-image">
                      <img src="images/principle.jpeg" alt="Sr. Edith Mwebaza - Principal">
                      <div class="principal-image-badge"><i class="fas fa-star"></i> Principal</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Programs Section -->
    <section class="programs-section py-5 bg-light animate-on-scroll">
      <div class="container">
        <div class="row">
          <div class="col-lg-12">
            <span class="tag tag-primary"><i class="fas fa-graduation-cap"></i> Academics</span>
            <h2 class="section-title">Programs Offered</h2>
            <div class="section-divider"></div>
            <p>Currently, school offers four (4) programs:</p>
            <div class="programs-list">
              <div class="program-item animate-delay-1">
                <div class="program-icon">
                  <i class="fas fa-user-nurse"></i>
                </div>
                <div class="program-details">
                  <h3>Certificate in Nursing</h3>
                  <div class="program-duration"><i class="fas fa-clock"></i> 2Â½ Years</div>
                  <p>Comprehensive nursing program with theoretical and practical training</p>
                </div>
              </div>
              <div class="program-item animate-delay-2">
                <div class="program-icon">
                  <i class="fas fa-baby"></i>
                </div>
                <div class="program-details">
                  <h3>Certificate in Midwifery</h3>
                  <div class="program-duration"><i class="fas fa-clock"></i> 2Â½ Years</div>
                  <p>Specialized midwifery program with hands on delivery experience</p>
                </div>
              </div>
              <div class="program-item animate-delay-3">
                <div class="program-icon">
                  <i class="fas fa-user-md"></i>
                </div>
                <div class="program-details">
                  <h3>Diploma in Nursing â€“ Extension</h3>
                  <div class="program-duration"><i class="fas fa-clock"></i> 1Â½ Years</div>
                  <p>Advanced program for enrolled nurses seeking diploma qualification</p>
                </div>
              </div>
              <div class="program-item animate-delay-4">
                <div class="program-icon">
                  <i class="fas fa-stethoscope"></i>
                </div>
                <div class="program-details">
                  <h3>Diploma in Midwifery â€“ Extension</h3>
                  <div class="program-duration"><i class="fas fa-clock"></i> 1Â½ Years</div>
                  <p>Advanced program for enrolled midwives</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Campus Life Section -->
    <section class="campus-life-section py-5 animate-on-scroll">
      <div class="container">
        <div class="row">
          <div class="col-lg-12">
            <span class="tag tag-gold"><i class="fas fa-camera"></i> Campus Life</span>
            <h2 class="section-title">Campus Life</h2>
            <div class="section-divider"></div>
            <div class="campus-slider">
              <!-- Slider Container -->
              <div class="slider-wrapper">
                <div class="slide active">
                  <img src="images/diploma-2students.jpeg" alt="Student Learning" class="img-fluid rounded-3 slide-img-students">
                  <div class="slide-caption">
                    <h4>Student Achievement</h4>
                    <p>Celebrating academic excellence and graduation milestones</p>
                  </div>
                </div>
                <div class="slide">
                  <img src="images/skills-lab-s.jpeg" alt="Skills Laboratory" class="img-fluid rounded-3 slide-img-lab">
                  <div class="slide-caption">
                    <h4>Skills Laboratory</h4>
                    <p>State of the art simulation equipment for practical training</p>
                  </div>
                </div>
                <div class="slide">
                   <img src="images/class.JPG" alt="Modern Classrooms" class="img-fluid rounded-3 slide-img-classroom">
                  <div class="slide-caption">
                    <h4>Modern Classrooms</h4>
                    <p>Well equipped learning environments with modern teaching aids</p>
                  </div>
                </div>
                <div class="slide">
                   <img src="images/school.JPG" alt="Campus Facilities" class="img-fluid rounded-3 slide-img-campus">
                  <div class="slide-caption">
                    <h4>Campus Facilities</h4>
                    <p>Safe and comfortable learning environment for students</p>
                  </div>
                </div>
                <div class="slide">
                  <img src="images/students-in-class.jpg" alt="Learning Environment" class="img-fluid rounded-3 slide-img-learning">
                  <div class="slide-caption">
                    <h4>Interactive Learning</h4>
                    <p>Engaging classroom sessions with modern teaching methods</p>
                  </div>
                </div>
                <div class="slide">
                  <img src="images/revision-library.jpg" alt="Library Study" class="img-fluid rounded-3 slide-img-library">
                  <div class="slide-caption">
                    <h4>Library Resources</h4>
                    <p>Quiet study spaces with extensive medical literature</p>
                  </div>
                </div>
                <div class="slide">
                  <img src="images/graduates-hero2.jpg" alt="Graduation Ceremony" class="img-fluid rounded-3 slide-img-graduation">
                  <div class="slide-caption">
                    <h4>Graduation Success</h4>
                    <p>Celebrating the achievements of our nursing graduates</p>
                  </div>
                </div>
                <div class="slide">
                  <img src="images/staffs-meeting1.JPG" alt="Staff Development" class="img-fluid rounded-3 slide-img-staff">
                  <div class="slide-caption">
                    <h4>Professional Staff</h4>
                    <p>Dedicated faculty committed to student excellence</p>
                  </div>
                </div>
                <div class="slide">
                  <img src="images/skill-nurses.jpeg" alt="Nursing Students in Skill Lab" class="img-fluid rounded-3 slide-img-hostel">
                  <div class="slide-caption">
                    <h4>Nursing Skills Lab</h4>
                    <p>Hands on practical training with medical simulation equipment</p>
                  </div>
                </div>
                <div class="slide">
                  <img src="images/parents-sitted-on-graduation-day.jpg" alt="Parent Support" class="img-fluid rounded-3 slide-img-parents">
                  <div class="slide-caption">
                    <h4>Family Support</h4>
                    <p>Proud parents celebrating their children's achievements</p>
                  </div>
                </div>
                <div class="slide">
                  <img src="images/hero1.jpg" alt="Campus Life" class="img-fluid rounded-3 slide-img-hero">
                  <div class="slide-caption">
                    <h4>Vibrant Campus</h4>
                    <p>Dynamic learning environment with diverse activities</p>
                  </div>
                </div>
                <div class="slide">
                  <img src="images/certificate-nurses-and-midwifery-in-graduation.jpg" alt="Nursing Excellence" class="img-fluid rounded-3 slide-img-nursing">
                  <div class="slide-caption">
                    <h4>Nursing Excellence</h4>
                    <p>Professional training for healthcare leaders of tomorrow</p>
                  </div>
                </div>
                <div class="slide">
                  <img src="images/students-hero.jpg" alt="Student Life" class="img-fluid rounded-3 slide-img-student-life">
                  <div class="slide-caption">
                    <h4>Student Community</h4>
                    <p>Supportive peer environment for holistic development</p>
                  </div>
                </div>
              </div>
              
              <!-- Navigation Controls -->
              <button class="slider-btn prev-btn" onclick="changeSlide(-1)">
                <i class="fas fa-chevron-left"></i>
              </button>
              <button class="slider-btn next-btn" onclick="changeSlide(1)">
                <i class="fas fa-chevron-right"></i>
              </button>
              
              <!-- Slide Indicators -->
              <div class="slider-indicators">
                <span class="indicator active" onclick="goToSlide(0)"></span>
                <span class="indicator" onclick="goToSlide(1)"></span>
                <span class="indicator" onclick="goToSlide(2)"></span>
                <span class="indicator" onclick="goToSlide(3)"></span>
                <span class="indicator" onclick="goToSlide(4)"></span>
                <span class="indicator" onclick="goToSlide(5)"></span>
                <span class="indicator" onclick="goToSlide(6)"></span>
                <span class="indicator" onclick="goToSlide(7)"></span>
                <span class="indicator" onclick="goToSlide(8)"></span>
                <span class="indicator" onclick="goToSlide(9)"></span>
                <span class="indicator" onclick="goToSlide(10)"></span>
                <span class="indicator" onclick="goToSlide(11)"></span>
                <span class="indicator" onclick="goToSlide(12)"></span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Strategic Objectives Section -->
    <section class="objectives-section py-5 animate-on-scroll">
      <div class="container">
        <div class="row">
          <div class="col-lg-12">
            <span class="tag tag-primary"><i class="fas fa-bullseye"></i> Goals</span>
            <h2 class="section-title">Strategic Objectives</h2>
            <div class="section-divider"></div>
            <div class="objectives-grid">
              <div class="objective-item animate-delay-1">
                <div class="objective-number">1</div>
                <div class="objective-content">
                  <h3>Build Institutional Capacity</h3>
                  <p>Build the Institutional capacity of the school to train quality nurses and midwives</p>
                </div>
              </div>
              <div class="objective-item animate-delay-2">
                <div class="objective-number">2</div>
                <div class="objective-content">
                  <h3>Resource Management</h3>
                  <p>Enhance resource mobilization, utilization and management for sustainable development of the school</p>
                </div>
              </div>
              <div class="objective-item animate-delay-3">
                <div class="objective-number">3</div>
                <div class="objective-content">
                  <h3>Partnerships & Networks</h3>
                  <p>Develop strategic partnerships and networks at local, national and international levels to enhance the learning/teaching environment</p>
                </div>
              </div>
              <div class="objective-item animate-delay-4">
                <div class="objective-number">4</div>
                <div class="objective-content">
                  <h3>Stakeholder Participation</h3>
                  <p>Promote the participation of all stakeholders in the affairs of the school</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

  </main>

  <!-- Apply Now & Donate CTA Section -->
  <section class="cta-section py-5 bg-primary text-white animate-on-scroll">
    <div class="container text-center">
      <h2 class="mb-4">Start Your Healthcare Journey Today</h2>
      <p class="lead mb-4">Join Iganga School of Nursing and Midwifery and become a healthcare professional</p>
      <div class="d-flex justify-content-center gap-3 flex-wrap">
        <a href="application.php" class="btn-3d btn-yellow btn-3d-lg px-5">
          <span class="shine"></span><i class="fas fa-paper-plane me-2"></i> Apply Now
        </a>
        <a href="donation.php" class="btn-3d btn-glass btn-3d-lg px-5">
          <span class="shine"></span><i class="fas fa-hand-holding-heart me-2"></i> Support Us
        </a>
      </div>
    </div>
  </section>

  <script>
    // Campus Life Slider JavaScript
    let currentSlide = 0;
    const slides = document.querySelectorAll('.slide');
    const indicators = document.querySelectorAll('.indicator');
    const totalSlides = slides.length;
    let autoSlideInterval;

    // Initialize slider
    function initSlider() {
      showSlide(0);
      startAutoSlide();
    }

    // Show specific slide
    function showSlide(index) {
      // Hide all slides
      slides.forEach(slide => slide.classList.remove('active'));
      indicators.forEach(indicator => indicator.classList.remove('active'));
      
      // Show current slide
      slides[index].classList.add('active');
      indicators[index].classList.add('active');
      
      currentSlide = index;
    }

    // Change slide (next/previous)
    function changeSlide(direction) {
      currentSlide += direction;
      
      if (currentSlide >= totalSlides) {
        currentSlide = 0;
      } else if (currentSlide < 0) {
        currentSlide = totalSlides - 1;
      }
      
      showSlide(currentSlide);
      resetAutoSlide();
    }

    // Go to specific slide
    function goToSlide(index) {
      showSlide(index);
      resetAutoSlide();
    }

    // Start automatic slide transition
    function startAutoSlide() {
      autoSlideInterval = setInterval(() => {
        changeSlide(1);
      }, 5000); // 5 seconds
    }

    // Reset automatic slide transition
    function resetAutoSlide() {
      clearInterval(autoSlideInterval);
      startAutoSlide();
    }

    // Pause auto-slide on hover
    function pauseAutoSlide() {
      clearInterval(autoSlideInterval);
    }

    // Resume auto-slide on mouse leave
    function resumeAutoSlide() {
      startAutoSlide();
    }

    // Initialize when DOM is loaded
    document.addEventListener('DOMContentLoaded', function() {
      initSlider();
      
      // Add hover events to slider
      const slider = document.querySelector('.campus-slider');
      if (slider) {
        slider.addEventListener('mouseenter', pauseAutoSlide);
        slider.addEventListener('mouseleave', resumeAutoSlide);
      }
      
      // Add keyboard navigation
      document.addEventListener('keydown', function(e) {
        if (e.key === 'ArrowLeft') {
          changeSlide(-1);
        } else if (e.key === 'ArrowRight') {
          changeSlide(1);
        }
      });
      
      // Add touch/swipe support for mobile
      let touchStartX = 0;
      let touchEndX = 0;
      
      const sliderWrapper = document.querySelector('.slider-wrapper');
      if (sliderWrapper) {
        sliderWrapper.addEventListener('touchstart', function(e) {
          touchStartX = e.changedTouches[0].screenX;
        });
        
        sliderWrapper.addEventListener('touchend', function(e) {
          touchEndX = e.changedTouches[0].screenX;
          handleSwipe();
        });
      }
      
      function handleSwipe() {
        const swipeThreshold = 50;
        const diff = touchStartX - touchEndX;
        
        if (Math.abs(diff) > swipeThreshold) {
          if (diff > 0) {
            // Swipe left - next slide
            changeSlide(1);
          } else {
            // Swipe right - previous slide
            changeSlide(-1);
          }
        }
      }
    });
  </script>

  <?php include('shared/_footer.php'); ?>
