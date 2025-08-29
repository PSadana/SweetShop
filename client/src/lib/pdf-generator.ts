import type { Order } from "@shared/schema";

export async function generateOrderPDF(order: Order): Promise<void> {
  // Create a new window for PDF generation
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    throw new Error('Could not open print window');
  }

  const customerInfo = order.customerInfo as any || {};
  
  // HTML content for the PDF
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Order Details - ${order.orderId}</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          max-width: 800px;
          margin: 0 auto;
          padding: 20px;
          color: #333;
        }
        .header {
          text-align: center;
          border-bottom: 2px solid #E91E63;
          padding-bottom: 20px;
          margin-bottom: 30px;
        }
        .header h1 {
          color: #E91E63;
          margin: 0;
        }
        .section {
          margin-bottom: 30px;
        }
        .section h2 {
          color: #E91E63;
          border-bottom: 1px solid #E91E63;
          padding-bottom: 5px;
          margin-bottom: 15px;
        }
        .info-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }
        .info-item {
          display: flex;
          justify-content: space-between;
          padding: 8px 0;
          border-bottom: 1px dotted #ccc;
        }
        .info-label {
          font-weight: bold;
          color: #666;
        }
        .cake-preview {
          text-align: center;
          background: linear-gradient(to bottom, #EBF8FF, #DBEAFE);
          padding: 40px;
          border-radius: 8px;
          margin: 20px 0;
        }
        .cake-icon {
          font-size: 120px;
          margin-bottom: 20px;
        }
        .customizations {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-top: 10px;
        }
        .customization-badge {
          background: #FFF2F8;
          color: #E91E63;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 12px;
          border: 1px solid #E91E63;
        }
        .footer {
          text-align: center;
          margin-top: 40px;
          padding-top: 20px;
          border-top: 1px solid #E91E63;
          color: #666;
        }
        @media print {
          body { margin: 0; }
          .no-print { display: none; }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>🎂 CakeWorks</h1>
        <h2>Order Details</h2>
        <p>Order #${order.orderId}</p>
      </div>

      <div class="section">
        <h2>Cake Preview</h2>
        <div class="cake-preview">
          <div class="cake-icon">🎂</div>
          <p><strong>Custom Cake Design</strong></p>
          <p>Your personalized cake as configured</p>
        </div>
      </div>

      <div class="info-grid">
        <div class="section">
          <h2>Customer Information</h2>
          <div class="info-item">
            <span class="info-label">Name:</span>
            <span>${customerInfo.name || 'N/A'}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Email:</span>
            <span>${customerInfo.email || 'N/A'}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Phone:</span>
            <span>${customerInfo.phone || 'N/A'}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Delivery Address:</span>
            <span>${customerInfo.address || 'N/A'}</span>
          </div>
        </div>

        <div class="section">
          <h2>Order Information</h2>
          <div class="info-item">
            <span class="info-label">SKU:</span>
            <span>${order.skuId}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Order Date:</span>
            <span>${new Date(order.createdAt!).toLocaleDateString()}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Delivery Date:</span>
            <span>${customerInfo.deliveryDate || 'TBD'}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Status:</span>
            <span style="text-transform: capitalize;">${order.status.replace('-', ' ')}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Total Price:</span>
            <span style="font-weight: bold; color: #E91E63;">$${order.finalPrice}</span>
          </div>
        </div>
      </div>

      ${order.personalization && Object.keys(order.personalization).length > 0 ? `
        <div class="section">
          <h2>Customizations</h2>
          <div class="customizations">
            ${Object.entries(order.personalization).map(([key, value]) => {
              const displayValue = typeof value === 'object' && value !== null ? 
                (value as any).value || (value as any).values?.join(', ') || 'Custom' 
                : String(value);
              return `<span class="customization-badge">${key}: ${displayValue}</span>`;
            }).join('')}
          </div>
        </div>
      ` : ''}

      ${order.specialInstructions ? `
        <div class="section">
          <h2>Special Instructions</h2>
          <div style="background: #f5f5f5; padding: 15px; border-radius: 8px; font-style: italic;">
            ${order.specialInstructions}
          </div>
        </div>
      ` : ''}

      <div class="footer">
        <p>Thank you for choosing CakeWorks!</p>
        <p>Generated on ${new Date().toLocaleString()}</p>
      </div>
    </body>
    </html>
  `;

  // Write content to the print window
  printWindow.document.write(htmlContent);
  printWindow.document.close();

  // Wait for content to load, then print
  printWindow.onload = () => {
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  };
}
