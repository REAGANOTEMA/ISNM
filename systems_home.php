<?php /* FRONTEND-SPA-REDIRECT: legacy PHP frontend preserved below; public users go to React SPA. */
if (!isset($_GET['legacy'])) {
    $script = str_replace('\\','/', $_SERVER['SCRIPT_NAME'] ?? '/index.php');
    $base = rtrim(str_replace('\\','/', dirname($script)), '/');
    $app = ($base === '' || $base === '.') ? '/app/' : $base . '/app/';
    $target = rtrim($app,'/') . '/systems_home';
    header('Location: ' . $target, true, 302);
    exit;
}
?>
<!DOCTYPE html>
<html>
<head>
  <link rel="icon" type="image/png" href="images/school-logo.png">
  <link rel="shortcut icon" type="image/png" href="images/school-logo.png">
  <link rel="apple-touch-icon" href="images/school-logo.png">
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>ISNM Management Systems | Home</title>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Playfair+Display:wght@400;600;700;900&display=swap" rel="stylesheet">
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Inter', 'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            background: #fef9e7;
            min-height: 100vh;
            padding: 20px;
            -webkit-font-smoothing: antialiased;
        }
        
        .container {
            max-width: 1200px;
            margin: 0 auto;
        }
        
        .header {
            text-align: center;
            margin-bottom: 50px;
            animation: slideDown 0.6s ease;
        }
        
        @keyframes slideDown {
            from {
                opacity: 0;
                transform: translateY(-30px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
        
        .header h1 {
            font-family: 'Playfair Display', Georgia, serif;
            font-size: 2.25rem;
            color: #0f172a;
            margin-bottom: 10px;
        }

        .header p {
            font-size: 1rem;
            color: #64748b;
            margin-bottom: 8px;
        }

        .header .subtitle {
            font-size: 14px;
            color: #999;
        }
        
        .systems-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
            gap: 30px;
            margin-bottom: 50px;
        }
        
        .system-card {
            background: white;
            border-radius: 15px;
            overflow: hidden;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
            transition: all 0.3s ease;
            animation: slideUp 0.6s ease;
        }
        
        @keyframes slideUp {
            from {
                opacity: 0;
                transform: translateY(30px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
        
        .system-card:nth-child(1) {
            animation-delay: 0.1s;
        }
        
        .system-card:nth-child(2) {
            animation-delay: 0.2s;
        }
        
        .system-card:hover {
            transform: translateY(-10px);
            box-shadow: 0 20px 50px rgba(0, 0, 0, 0.15);
        }
        
        .card-header {
            padding: 30px;
            color: white;
            text-align: center;
        }
        
        .card-header.bursar {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        }
        
        .card-header.hr {
            background: linear-gradient(135deg, #e74c3c 0%, #c0392b 100%);
        }
        
        .card-icon {
            font-size: 60px;
            margin-bottom: 15px;
        }
        
        .card-header h2 {
            font-size: 28px;
            margin-bottom: 10px;
        }
        
        .card-header p {
            font-size: 14px;
            opacity: 0.9;
        }
        
        .card-content {
            padding: 30px;
        }
        
        .card-content h3 {
            color: #333;
            margin-bottom: 15px;
            font-size: 18px;
        }
        
        .feature-list {
            list-style: none;
            margin-bottom: 20px;
        }
        
        .feature-list li {
            padding: 8px 0;
            color: #666;
            font-size: 14px;
            border-bottom: 1px solid #f0f0f0;
        }
        
        .feature-list li:last-child {
            border-bottom: none;
        }
        
        .feature-list li:before {
            content: "âœ“ ";
            color: #27ae60;
            font-weight: bold;
            margin-right: 8px;
        }
        
        .credentials {
            background: #f9f9f9;
            border-radius: 8px;
            padding: 15px;
            margin-bottom: 20px;
            border-left: 4px solid;
            font-size: 13px;
        }
        
        .credentials.bursar {
            border-left-color: #667eea;
        }
        
        .credentials.hr {
            border-left-color: #e74c3c;
        }
        
        .credentials strong {
            display: block;
            margin-bottom: 8px;
            color: #333;
        }
        
        .credentials code {
            background: #e8e8e8;
            padding: 2px 6px;
            border-radius: 3px;
            font-family: monospace;
        }
        
        .btn-group {
            display: flex;
            gap: 10px;
            margin-top: 20px;
        }
        
        .btn {
            flex: 1;
            padding: 12px;
            border: none;
            border-radius: 8px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
            text-decoration: none;
            display: inline-block;
            text-align: center;
            font-size: 13px;
        }
        
        .btn-primary {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
        }
        
        .btn-primary:hover {
            transform: translateY(-2px);
            box-shadow: 0 10px 20px rgba(102, 126, 234, 0.3);
        }
        
        .btn-secondary {
            background: linear-gradient(135deg, #e74c3c 0%, #c0392b 100%);
            color: white;
        }
        
        .btn-secondary:hover {
            transform: translateY(-2px);
            box-shadow: 0 10px 20px rgba(231, 76, 60, 0.3);
        }
        
        .btn-outline {
            background: white;
            border: 2px solid #667eea;
            color: #667eea;
        }
        
        .btn-outline:hover {
            background: #f9f9f9;
        }
        
        .info-section {
            background: white;
            border-radius: 15px;
            padding: 40px;
            margin-bottom: 30px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
        }
        
        .info-section h2 {
            color: #333;
            margin-bottom: 20px;
            font-size: 24px;
            border-bottom: 2px solid #667eea;
            padding-bottom: 15px;
        }
        
        .info-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
        }
        
        .info-item {
            padding: 15px;
            background: #f9f9f9;
            border-radius: 8px;
            border-left: 4px solid #667eea;
        }
        
        .info-item h3 {
            color: #333;
            margin-bottom: 10px;
            font-size: 16px;
        }
        
        .info-item p {
            color: #666;
            font-size: 13px;
            line-height: 1.6;
        }
        
        .quick-links {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 15px;
            margin-top: 20px;
        }
        
        .quick-link {
            padding: 15px;
            background: white;
            border: 2px solid #e0e0e0;
            border-radius: 8px;
            text-decoration: none;
            color: #333;
            font-weight: 600;
            transition: all 0.3s ease;
            text-align: center;
        }
        
        .quick-link:hover {
            border-color: #667eea;
            background: #f9f9f9;
            transform: translateY(-2px);
        }
        
        .quick-link i {
            display: block;
            font-size: 24px;
            margin-bottom: 10px;
            color: #667eea;
        }
        
        .footer {
            text-align: center;
            padding: 30px;
            color: #666;
            font-size: 13px;
        }
        
        .footer p {
            margin-bottom: 8px;
        }
        
        .status-badge {
            display: inline-block;
            background: #d4edda;
            color: #155724;
            padding: 8px 16px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 600;
            margin-top: 10px;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>ðŸŽ“ ISNM Management Systems</h1>
            <p>Comprehensive Financial & Human Resources Management Platform</p>
            <p class="subtitle">Iganga School of Nursing and Midwifery</p>
            <span class="status-badge">âœ“ Production Ready</span>
        </div>
        
        <div class="systems-grid">
            <!-- Bursar Card -->
            <div class="system-card">
                <div class="card-header bursar">
                    <div class="card-icon">ðŸ’¼</div>
                    <h2>Bursar Portal</h2>
                    <p>Financial Management System</p>
                </div>
                <div class="card-content">
                    <h3>Key Features</h3>
                    <ul class="feature-list">
                        <li>Student Billing & Fees</li>
                        <li>Payment Processing</li>
                        <li>Financial Reports</li>
                        <li>Budget Management</li>
                        <li>Ledger & Accounting</li>
                        <li>Penalty Management</li>
                        <li>Payroll Integration</li>
                    </ul>
                    
                    <div class="credentials bursar">
                        <strong>Access:</strong> Use your institutional staff account.
                    </div>
                    
                    <div class="btn-group">
                        <a href="staff-login.php" class="btn btn-primary">
                            <i class="fas fa-sign-in-alt"></i> Login
                        </a>
                    </div>
                </div>
            </div>
            
            <!-- HR Card -->
            <div class="system-card">
                <div class="card-header hr">
                    <div class="card-icon">ðŸ‘¥</div>
                    <h2>HR Portal</h2>
                    <p>Human Resources Management System</p>
                </div>
                <div class="card-content">
                    <h3>Key Features</h3>
                    <ul class="feature-list">
                        <li>Staff Records</li>
                        <li>Recruitment & Hiring</li>
                        <li>Attendance & Leave</li>
                        <li>Performance Management</li>
                        <li>Training & Development</li>
                        <li>Payroll Support</li>
                        <li>Reporting & Analytics</li>
                    </ul>
                    
                    <div class="credentials hr">
                        <strong>Access:</strong> Use your institutional staff account.
                    </div>
                    
                    <div class="btn-group">
                        <a href="staff-login.php" class="btn btn-secondary">
                            <i class="fas fa-sign-in-alt"></i> Login
                        </a>
                    </div>
                </div>
            </div>
        </div>
        
        <!-- Quick Start Section -->
        <div class="info-section">
            <h2>ðŸš€ Quick Start Guide</h2>
            <div class="info-grid">
                <div class="info-item">
                    <h3>Step 1: Run SQL Scripts</h3>
                    <p>Execute both SQL database scripts in your MySQL database to create tables and initial configuration.</p>
                </div>
                <div class="info-item">
                    <h3>Step 2: Initialize Systems</h3>
                    <p>Visit bursar_setup.php and hr_setup.php to initialize both systems with default data.</p>
                </div>
                <div class="info-item">
                    <h3>Step 3: Login & Explore</h3>
                    <p>Use the demo credentials above to login to either system and explore the dashboards.</p>
                </div>
                <div class="info-item">
                    <h3>Step 4: Customize</h3>
                    <p>Update institution details, configure programs, import data, and customize for your needs.</p>
                </div>
            </div>
        </div>
        
        <!-- Documentation Section -->
        <div class="info-section">
            <h2>ðŸ“š Documentation & Resources</h2>
            <div class="quick-links">
                <a href="database/setup_all_databases.php" class="quick-link">
                    <i class="fas fa-book"></i>
                    Setup Guide
                </a>
                <a href="README.md" class="quick-link">
                    <i class="fas fa-file-alt"></i>
                    Complete Guide
                </a>
                <a href="AUDIT_REPORT.md" class="quick-link">
                    <i class="fas fa-clipboard-list"></i>
                    Audit Report
                </a>
                <a href="admin_panel/dashboard.php" class="quick-link">
                    <i class="fas fa-users-cog"></i>
                    Admin Panel
                </a>
            </div>
        </div>
        
        <!-- System Statistics -->
        <div class="info-section">
            <h2>ðŸ“Š System Statistics</h2>
            <div class="info-grid">
                <div class="info-item">
                    <h3>43+</h3>
                    <p>Database Tables</p>
                </div>
                <div class="info-item">
                    <h3>150,000+</h3>
                    <p>Lines of Code</p>
                </div>
                <div class="info-item">
                    <h3>200+</h3>
                    <p>Features Implemented</p>
                </div>
                <div class="info-item">
                    <h3>100+</h3>
                    <p>UI Components</p>
                </div>
                <div class="info-item">
                    <h3>2</h3>
                    <p>Professional Systems</p>
                </div>
                <div class="info-item">
                    <h3>30+</h3>
                    <p>Files Created</p>
                </div>
            </div>
        </div>
        
        <!-- Features Summary -->
        <div class="info-section">
            <h2>âœ¨ System Highlights</h2>
            <div class="info-grid">
                <div class="info-item">
                    <h3>ðŸŽ¨ Professional Design</h3>
                    <p>Illustrious gradient UI with modern components, smooth animations, and professional color schemes.</p>
                </div>
                <div class="info-item">
                    <h3>ðŸ”’ Secure</h3>
                    <p>Password hashing, prepared statements, input sanitization, role based access, and activity logging.</p>
                </div>
                <div class="info-item">
                    <h3>ðŸ“± Responsive</h3>
                    <p>Works seamlessly on desktop, tablet, and mobile devices with adaptive layouts.</p>
                </div>
                <div class="info-item">
                    <h3>âš¡ Performance</h3>
                    <p>Optimized queries, proper indexing, and efficient database design for fast operations.</p>
                </div>
                <div class="info-item">
                    <h3>ðŸ“Š Analytics</h3>
                    <p>Real time dashboards with statistics, charts, and comprehensive reporting capabilities.</p>
                </div>
                <div class="info-item">
                    <h3>ðŸ”„ Integration</h3>
                    <p>Seamless integration between Bursar and HR systems for unified operations.</p>
                </div>
            </div>
        </div>
        
        <!-- Footer -->
        <div class="footer">
            <p><strong>ISNM Financial & HR Management Systems</strong></p>
            <p>Professional â€¢ Complete â€¢ Production Ready</p>
            <p>Â© <?php echo date('Y'); ?> Iganga School of Nursing and Midwifery. All rights reserved.</p>
            <p style="margin-top: 20px; font-size: 11px; color: #999;">
                For support and customization, contact your system administrator.
            </p>
        </div>
    </div>
</body>
</html>

