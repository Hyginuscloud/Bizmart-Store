import React, { useState } from 'react';
import { 
  Server, 
  Database, 
  Download, 
  CheckCircle2, 
  Copy, 
  FileCode, 
  ShieldCheck, 
  Key, 
  ExternalLink 
} from 'lucide-react';

export const CPanelDeploymentPage: React.FC = () => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  const sqlSchema = `-- ============================================================
-- GLOBALBIZMART - BIZMART STORE
-- PRODUCTION DATABASE SCHEMA FOR ASURA HOSTING CPANEL (MySQL 8.0+)
-- ============================================================

CREATE DATABASE IF NOT EXISTS \`globalbizmart_db\` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE \`globalbizmart_db\`;

-- 1. Users Table (Unified Multi-Role Architecture)
CREATE TABLE IF NOT EXISTS \`users\` (
  \`id\` VARCHAR(64) PRIMARY KEY,
  \`name\` VARCHAR(255) NOT NULL,
  \`username\` VARCHAR(100) UNIQUE NOT NULL,
  \`email\` VARCHAR(255) UNIQUE NOT NULL,
  \`phone\` VARCHAR(32) NOT NULL,
  \`password_hash\` VARCHAR(255) NOT NULL,
  \`country\` VARCHAR(64) DEFAULT 'Nigeria',
  \`state\` VARCHAR(64) DEFAULT 'Lagos',
  \`city\` VARCHAR(64) DEFAULT 'Lagos',
  \`avatar\` VARCHAR(500) NULL,
  \`is_verified\` TINYINT(1) DEFAULT 1,
  \`is_suspended\` TINYINT(1) DEFAULT 0,
  \`is_banned\` TINYINT(1) DEFAULT 0,
  \`roles\` JSON NOT NULL, -- e.g. ["buyer","seller","service_provider","host","real_estate_agent","ride_driver"]
  \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. Products Table
CREATE TABLE IF NOT EXISTS \`products\` (
  \`id\` VARCHAR(64) PRIMARY KEY,
  \`seller_id\` VARCHAR(64) NOT NULL,
  \`title\` VARCHAR(255) NOT NULL,
  \`description\` TEXT NOT NULL,
  \`category\` VARCHAR(100) NOT NULL,
  \`subcategory\` VARCHAR(100) NOT NULL,
  \`price\` DECIMAL(15,2) NOT NULL,
  \`currency\` VARCHAR(10) DEFAULT 'NGN',
  \`condition\` ENUM('Brand New', 'Like New', 'Refurbished', 'Fairly Used') DEFAULT 'Brand New',
  \`stock\` INT DEFAULT 1,
  \`location\` VARCHAR(255) NOT NULL,
  \`state\` VARCHAR(64) NOT NULL,
  \`city\` VARCHAR(64) NOT NULL,
  \`images\` JSON NOT NULL,
  \`video_url\` VARCHAR(500) NULL,
  \`youtube_url\` VARCHAR(500) NULL,
  \`is_sponsored\` TINYINT(1) DEFAULT 0,
  \`views\` INT DEFAULT 0,
  \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (\`seller_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 3. Services & Satellite Installation Table
CREATE TABLE IF NOT EXISTS \`services\` (
  \`id\` VARCHAR(64) PRIMARY KEY,
  \`provider_id\` VARCHAR(64) NOT NULL,
  \`title\` VARCHAR(255) NOT NULL,
  \`category\` VARCHAR(100) NOT NULL,
  \`subcategory\` VARCHAR(100) NOT NULL,
  \`starting_price\` DECIMAL(15,2) NOT NULL,
  \`location\` VARCHAR(255) NOT NULL,
  \`state\` VARCHAR(64) NOT NULL,
  \`city\` VARCHAR(64) NOT NULL,
  \`description\` TEXT NOT NULL,
  \`images\` JSON NOT NULL,
  \`youtube_url\` VARCHAR(500) NULL,
  \`is_satellite_specialist\` TINYINT(1) DEFAULT 0,
  \`is_approved\` TINYINT(1) DEFAULT 1,
  \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (\`provider_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 4. Stays, Short-Lets, Yearly Accommodation & Shop Rentals
CREATE TABLE IF NOT EXISTS \`stays\` (
  \`id\` VARCHAR(64) PRIMARY KEY,
  \`host_id\` VARCHAR(64) NOT NULL,
  \`title\` VARCHAR(255) NOT NULL,
  \`stay_type\` ENUM('short_let', 'serviced_apartment', 'private_room', 'bed_and_breakfast', 'yearly_accommodation', 'shop_rental') NOT NULL,
  \`state\` VARCHAR(64) NOT NULL,
  \`city\` VARCHAR(64) NOT NULL,
  \`address_or_area\` VARCHAR(255) NOT NULL,
  \`daily_price\` DECIMAL(15,2) DEFAULT 0.00,
  \`yearly_price\` DECIMAL(15,2) DEFAULT 0.00,
  \`pay_at_property\` TINYINT(1) DEFAULT 1,
  \`images\` JSON NOT NULL,
  \`youtube_url\` VARCHAR(500) NULL,
  \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (\`host_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 5. Real Estate Table (Lands & Houses with Title Documents)
CREATE TABLE IF NOT EXISTS \`real_estate\` (
  \`id\` VARCHAR(64) PRIMARY KEY,
  \`agent_id\` VARCHAR(64) NOT NULL,
  \`title\` VARCHAR(255) NOT NULL,
  \`property_type\` ENUM('land_for_sale', 'house_for_sale', 'house_for_rent', 'shop_rental') NOT NULL,
  \`price\` DECIMAL(15,2) NOT NULL,
  \`state\` VARCHAR(64) NOT NULL,
  \`city\` VARCHAR(64) NOT NULL,
  \`location\` VARCHAR(255) NOT NULL,
  \`size_dimension\` VARCHAR(100) NOT NULL,
  \`title_document\` ENUM('C of O', 'Governor Consent', 'Gazette', 'Deed of Assignment', 'Registered Survey', 'Excision') NOT NULL,
  \`is_verified_title\` TINYINT(1) DEFAULT 1,
  \`inspection_fee\` DECIMAL(15,2) DEFAULT 0.00,
  \`images\` JSON NOT NULL,
  \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (\`agent_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 6. Rides & Transportation Table
CREATE TABLE IF NOT EXISTS \`rides\` (
  \`id\` VARCHAR(64) PRIMARY KEY,
  \`driver_id\` VARCHAR(64) NOT NULL,
  \`vehicle_type\` ENUM('car_taxi', 'bike_dispatch', 'keke_tricycle', 'bus_interstate') NOT NULL,
  \`vehicle_model\` VARCHAR(100) NOT NULL,
  \`vehicle_plate\` VARCHAR(50) NOT NULL,
  \`base_city\` VARCHAR(64) NOT NULL,
  \`starting_fare\` DECIMAL(15,2) NOT NULL,
  \`is_available_now\` TINYINT(1) DEFAULT 1,
  \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (\`driver_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 7. PayScrow Escrow Orders Table
CREATE TABLE IF NOT EXISTS \`orders\` (
  \`id\` VARCHAR(64) PRIMARY KEY,
  \`order_number\` VARCHAR(64) UNIQUE NOT NULL,
  \`buyer_id\` VARCHAR(64) NOT NULL,
  \`subtotal\` DECIMAL(15,2) NOT NULL,
  \`delivery_charge\` DECIMAL(15,2) DEFAULT 0.00,
  \`platform_commission\` DECIMAL(15,2) DEFAULT 0.00, -- STRICTLY 0.00 AT LAUNCH
  \`total_amount\` DECIMAL(15,2) NOT NULL,
  \`payment_method\` ENUM('payscrow_escrow', 'paystack_direct', 'pay_at_property') NOT NULL,
  \`escrow_status\` ENUM('Payment Secured in Escrow', 'Seller Processing', 'Shipped', 'Delivered', 'Release Authorized', 'Disputed', 'Refunded') DEFAULT 'Payment Secured in Escrow',
  \`escrow_reference\` VARCHAR(100) NOT NULL,
  \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;
`;

  const htaccessContent = `# Apache .htaccess for Asura Hosting cPanel
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  
  # Force HTTPS
  RewriteCond %{HTTPS} !=on
  RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
  
  # Forward all requests to index.html for React SPA Router
  RewriteRule ^index\\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>

# Caching & Security Headers
<IfModule mod_headers.c>
  Header set X-Content-Type-Options "nosniff"
  Header set X-Frame-Options "SAMEORIGIN"
  Header set X-XSS-Protection "1; mode=block"
  Header set Referrer-Policy "strict-origin-when-cross-origin"
</IfModule>
`;

  const envContent = `# .env Configuration for Asura Hosting cPanel
APP_NAME=GlobalBizMart
APP_ENV=production
APP_URL=https://yourdomain.com

# Asura Hosting MySQL Connection
DB_CONNECTION=mysql
DB_HOST=localhost
DB_PORT=3306
DB_DATABASE=yourusername_globalbizmart
DB_USERNAME=yourusername_dbuser
DB_PASSWORD=YourSecurePassword123!

# PayScrow Marketplace Broker API v3
PAYSCROW_API_URL=https://payscrow.net/api/v3
PAYSCROW_BROKER_KEY=ps_live_broker_key_here
PAYSCROW_BROKER_SECRET=ps_live_secret_here
PAYSCROW_SANDBOX=false

# Paystack API
PAYSTACK_PUBLIC_KEY=pk_live_xxxxxxxxxxxxxxxxxxxx
PAYSTACK_SECRET_KEY=sk_live_xxxxxxxxxxxxxxxxxxxx

# Optional: Google Apps Script Webhook URL for Google Sheets CRM & Gmail alerts
GAS_WEBHOOK_URL=https://script.google.com/macros/s/AKfycbx_SAMPLE_ID/exec
`;

  const gasScriptContent = `/**
 * GLOBALBIZMART - GOOGLE APPS SCRIPT (GAS) COMPANION MICROSERVICE
 * Architecture Role: Runs on Google Workspace infrastructure.
 * Listens to order and vendor events from cPanel / PayScrow webhooks,
 * appends rows to Google Sheets, and dispatches instant customer email receipts.
 */

function doPost(e) {
  try {
    var rawData = e.postData.contents;
    var data = JSON.parse(rawData);
    
    // 1. Log to Google Sheet
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(["Timestamp", "Order Number", "Customer Name", "Customer Email", "Item Count", "Total Amount (NGN)", "Escrow Status", "Payment Method"]);
    }
    
    sheet.appendRow([
      new Date(),
      data.orderNumber || "N/A",
      data.buyerName || "Customer",
      data.buyerEmail || "N/A",
      data.items ? data.items.length : 1,
      data.totalAmount || 0,
      data.escrowStatus || "Payment Secured in Escrow",
      data.paymentMethod || "PayScrow Escrow"
    ]);

    // 2. Dispatch Automated Confirmation Email via Gmail
    if (data.buyerEmail && data.buyerEmail.indexOf("@") !== -1) {
      var subject = "GlobalBizMart Order #" + data.orderNumber + " - Escrow Secured";
      var body = "Hello " + data.buyerName + ",\\n\\n" +
        "Thank you for shopping on GlobalBizMart (Bizmart Store).\\n\\n" +
        "Your payment of NGN " + Number(data.totalAmount).toLocaleString() + " is safely secured in PayScrow neutral escrow.\\n" +
        "Funds will NOT be released to the vendor until you inspect and approve your package.\\n\\n" +
        "Order Reference: " + data.orderNumber + "\\n\\n" +
        "Best regards,\\nGlobalBizMart Escrow Operations Desk";
      
      GmailApp.sendEmail(data.buyerEmail, subject, body);
    }

    return ContentService.createTextOutput(JSON.stringify({
      status: "success",
      message: "Order logged and email dispatched via Google Apps Script"
    })).setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({
      status: "error",
      message: err.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}
`;

  const downloadSQL = () => {
    const element = document.createElement('a');
    const file = new Blob([sqlSchema], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = 'globalbizmart_cpanel_schema.sql';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="space-y-8 pb-16">
      
      {/* Header */}
      <div className="bg-gradient-to-r from-[#071b49] via-[#0b1f4c] to-[#1e1035] rounded-3xl p-8 text-white shadow-xl">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 text-xs font-bold mb-3">
          <Server className="w-3.5 h-3.5 text-cyan-400" />
          <span>Asura Hosting cPanel · Production Deployment Kit</span>
        </div>

        <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
          Asura Hosting cPanel Deployment Guide
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 mt-2 max-w-2xl leading-relaxed">
          Complete, verified step-by-step instructions for deploying GlobalBizMart (Bizmart Store) on Asura Hosting shared or cloud cPanel with MySQL 8.0+, PHP 8.2+, Apache .htaccess, and PayScrow webhooks.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            onClick={downloadSQL}
            className="px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs shadow-md transition flex items-center gap-2"
          >
            <Download className="w-4 h-4" /> Download Complete MySQL Database Schema (.sql)
          </button>
        </div>
      </div>

      {/* Step by Step Deployment Guide */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Step 1 */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3 text-xs">
          <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-950 text-blue-600 font-bold flex items-center justify-center">
            1
          </div>
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">
            MySQL Database Wizard in Asura cPanel
          </h3>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            1. Log into your <strong>Asura Hosting cPanel</strong> dashboard.<br />
            2. Under <em>Databases</em>, click <strong>MySQL Database Wizard</strong>.<br />
            3. Create database: <code>youruser_globalbizmart</code>.<br />
            4. Create database user with a secure password.<br />
            5. Check <strong>ALL PRIVILEGES</strong> and click <em>Make Changes</em>.<br />
            6. Open <strong>phpMyAdmin</strong> in cPanel, select the database, and click <strong>Import</strong> using the downloaded <code>globalbizmart_cpanel_schema.sql</code> file.
          </p>
        </div>

        {/* Step 2 */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3 text-xs">
          <div className="w-8 h-8 rounded-lg bg-orange-100 dark:bg-orange-950 text-orange-600 font-bold flex items-center justify-center">
            2
          </div>
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">
            File Manager &amp; Public HTML Upload
          </h3>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            1. Run <code>npm run build</code> locally to produce the optimized production assets in <code>dist/</code>.<br />
            2. Zip the contents of <code>dist/</code> into <code>build.zip</code>.<br />
            3. In Asura cPanel, open <strong>File Manager</strong> and navigate to <code>public_html</code>.<br />
            4. Upload <code>build.zip</code> and click <strong>Extract</strong> directly inside <code>public_html/</code>.<br />
            5. Ensure <code>index.html</code>, <code>icon.svg</code>, and <code>manifest.json</code> sit at the root of <code>public_html</code>.
          </p>
        </div>

        {/* Step 3 */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3 text-xs">
          <div className="w-8 h-8 rounded-lg bg-purple-100 dark:bg-purple-950 text-purple-600 font-bold flex items-center justify-center">
            3
          </div>
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">
            PHP Version &amp; Extensions in Asura Hosting
          </h3>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            1. In Asura cPanel, click <strong>Select PHP Version</strong>.<br />
            2. Select <strong>PHP 8.2</strong> or newer.<br />
            3. Under <em>Extensions</em>, ensure the following are enabled:<br />
            <code>pdo_mysql</code>, <code>curl</code>, <code>openssl</code>, <code>mbstring</code>, <code>fileinfo</code>, <code>gd</code>, <code>zip</code>.<br />
            4. Under <em>Options</em>, set <code>upload_max_filesize = 64M</code> and <code>post_max_size = 64M</code> to accommodate 60-second product and stay video uploads.
          </p>
        </div>

        {/* Step 4 */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3 text-xs">
          <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-600 font-bold flex items-center justify-center">
            4
          </div>
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">
            SSL &amp; PayScrow Webhook Setup
          </h3>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            1. Under <em>Security</em> in cPanel, open <strong>SSL/TLS Status</strong> and run <strong>AutoSSL</strong> to generate free Let's Encrypt certificates.<br />
            2. In your <strong>PayScrow Portal</strong>, register your webhook endpoint:<br />
            <code>https://yourdomain.com/api/payscrow/webhook</code>.<br />
            3. PayScrow will securely notify your platform when escrow funds are verified or released.
          </p>
        </div>

      </div>

      {/* Code Snippets (.htaccess & .env) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* .htaccess */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <FileCode className="w-4 h-4 text-orange-500" />
              .htaccess File for public_html
            </h4>
            <button
              onClick={() => copyToClipboard(htaccessContent, 'htaccess')}
              className="px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 text-[11px] font-semibold flex items-center gap-1 transition"
            >
              <Copy className="w-3 h-3" />
              {copiedKey === 'htaccess' ? 'Copied!' : 'Copy'}
            </button>
          </div>
          <pre className="p-3 rounded-xl bg-slate-950 text-slate-300 font-mono text-[11px] overflow-x-auto">
            {htaccessContent}
          </pre>
        </div>

        {/* .env */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Key className="w-4 h-4 text-purple-500" />
              cPanel .env Configuration Template
            </h4>
            <button
              onClick={() => copyToClipboard(envContent, 'env')}
              className="px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 text-[11px] font-semibold flex items-center gap-1 transition"
            >
              <Copy className="w-3 h-3" />
              {copiedKey === 'env' ? 'Copied!' : 'Copy'}
            </button>
          </div>
          <pre className="p-3 rounded-xl bg-slate-950 text-slate-300 font-mono text-[11px] overflow-x-auto">
            {envContent}
          </pre>
        </div>

      </div>

      {/* Google Apps Script (GAS) Microservice Section */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 text-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-bold text-[10px] mb-1">
              Google Workspace &amp; Apps Script (GAS) Integration
            </div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              Google Apps Script Companion Webhook Service (Code.gs)
            </h3>
            <p className="text-slate-500 text-[11px] mt-0.5">
              Technical Note: GAS executes in Google Cloud (not natively inside cPanel Apache). Deploy this script as a Google Web App to receive cPanel / PayScrow webhooks for Google Sheets CRM logging and automated customer Gmail notifications.
            </p>
          </div>
          <button
            onClick={() => copyToClipboard(gasScriptContent, 'gas')}
            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center gap-1.5 transition self-start sm:self-auto shrink-0"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>{copiedKey === 'gas' ? 'Copied Script!' : 'Copy Code.gs'}</span>
          </button>
        </div>

        <pre className="p-4 rounded-xl bg-slate-950 text-emerald-300 font-mono text-[11px] overflow-x-auto max-h-72">
          {gasScriptContent}
        </pre>

        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed">
          <strong>Deployment Steps:</strong> 1. Open Google Sheets and go to <em>Extensions &gt; Apps Script</em>. 2. Paste the code above into <code>Code.gs</code>. 3. Click <strong>Deploy &gt; New Deployment</strong>, select <em>Web App</em>, set execute as "Me", and access to "Anyone". 4. Copy the Web App URL and add it to your cPanel <code>.env</code> as <code>GAS_WEBHOOK_URL</code>.
        </div>
      </div>

    </div>
  );
};
