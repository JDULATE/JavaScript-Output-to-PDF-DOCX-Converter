const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: Arial, Helvetica, sans-serif; margin: 40px; color: #333; }
    h1 { color: #0066cc; border-bottom: 2px solid #0066cc; padding-bottom: 10px; }
    h2 { color: #0088cc; margin-top: 30px; }
    table { border-collapse: collapse; width: 100%; margin: 20px 0; }
    th { background-color: #0066cc; color: white; padding: 12px; text-align: left; }
    td { padding: 10px; border-bottom: 1px solid #ddd; }
    tr:nth-child(even) { background-color: #f2f8ff; }
    img { max-width: 100%; border-radius: 8px; margin: 10px 0; }
    ul { line-height: 1.8; }
    .highlight { background-color: #fff3cd; padding: 15px; border-left: 4px solid #ffc107; margin: 20px 0; }
  </style>
</head>
<body>
  <h1>Quarterly Sales Report Q2 2024</h1>

  <div class="highlight">
    <strong>Executive Summary:</strong> Total revenue increased by 18.5% compared to Q1 2024.
  </div>

  <h2>Revenue by Region</h2>
  <table>
    <tr>
      <th>Region</th>
      <th>Q1 Revenue</th>
      <th>Q2 Revenue</th>
      <th>Growth</th>
    </tr>
    <tr>
      <td>North America</td>
      <td>$2,450,000</td>
      <td>$2,890,000</td>
      <td>+18.0%</td>
    </tr>
    <tr>
      <td>Europe</td>
      <td>$1,870,000</td>
      <td>$2,310,000</td>
      <td>+23.5%</td>
    </tr>
    <tr>
      <td>Asia Pacific</td>
      <td>$1,420,000</td>
      <td>$1,650,000</td>
      <td>+16.2%</td>
    </tr>
    <tr>
      <td>Latin America</td>
      <td>$680,000</td>
      <td>$790,000</td>
      <td>+16.2%</td>
    </tr>
  </table>

  <h2>Key Achievements</h2>
  <ul>
    <li>Launched product line in 3 new European markets</li>
    <li>Increased enterprise customer acquisition by 35%</li>
    <li>Reduced customer churn rate from 4.2% to 2.8%</li>
    <li>Successfully migrated to cloud infrastructure (99.99% uptime)</li>
  </ul>

  <h2>Product Performance</h2>
  <table>
    <tr>
      <th>Product</th>
      <th>Units Sold</th>
      <th>Revenue</th>
      <th>Market Share</th>
    </tr>
    <tr>
      <td>ProSuite Analytics</td>
      <td>12,450</td>
      <td>$1,245,000</td>
      <td>34%</td>
    </tr>
    <tr>
      <td>CloudSync Enterprise</td>
      <td>8,920</td>
      <td>$2,230,000</td>
      <td>29%</td>
    </tr>
    <tr>
      <td>SecureVault Pro</td>
      <td>15,600</td>
      <td>$780,000</td>
      <td>22%</td>
    </tr>
    <tr>
      <td>DataBridge API</td>
      <td>2,100</td>
      <td>$525,000</td>
      <td>15%</td>
    </tr>
  </table>

  <h2>Outlook Q3 2024</h2>
  <p>
    With the upcoming launch of our AI-powered recommendation engine and expansion into
    the Middle Eastern market, we project Q3 revenue to exceed $8.2 million. We remain
    committed to sustainable growth and customer-centric innovation.
  </p>
</body>
</html>`;

console.log(html);
console.log('');
console.log('Report generated at: ' + new Date().toISOString());