import LegalLayout from "@/Layouts/LegalLayout";

interface PrivacyPolicyProps {
  /** The date the policy was last updated. Defaults to today's date. */
  lastUpdated?: string;
  /** The name of your company or event. */
  companyName?: string;
  /** Contact email address. */
  contactEmail?: string;
  /** Contact phone number. */
  contactPhone?: string;
  /** Contact physical address. */
  contactAddress?: string;
  /** Optional additional CSS classes for the container */
  className?: string;
}

const PrivacyPolicy = ({
  companyName = 'Accessible Experiences Sdn Bhd',
  contactEmail = 'hello@bonbon.com.my',
  contactPhone = '+6012 7456 785',
  contactAddress = 'Suite 9.01, Menara Summit, Persiaran Kewajipan, USJ 1, 47600 Subang Jaya, Selangor',
  className = '',
}: PrivacyPolicyProps) => {
    return (
        <LegalLayout
            title="Privacy Policy"
            lastUpdated="1 December 2026"
        >
<div className={`max-w-4xl mx-auto p-6 md:p-6 bg-white text-gray-800 font-sans ${className}`}>

      <p className="mb-4 leading-relaxed">
        This Privacy Policy explains how <strong>{companyName}</strong> ("we", "our", or "us") collects, uses, stores, and protects your personal information when you register for our events or use our website.
      </p>
      <p className="mb-8 leading-relaxed">
        By using our website or registering for an event, you agree to this Privacy Policy.
      </p>

      <hr className="border-gray-200 mb-8" />

      {/* Section 1 */}
      <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-3">1. Information We Collect</h2>
      <p className="mb-3 leading-relaxed">We may collect the following information:</p>
      <ul className="list-disc list-inside space-y-2 mb-4 ml-4">
        <li>Full Name</li>
        <li>Email Address</li>
        <li>Mobile Number</li>
        <li>Billing Information</li>
        <li>Payment Transaction Reference</li>
        <li>Event Registration Details</li>
        <li>Uploaded Documents or Forms (if applicable)</li>
      </ul>
      <p className="mb-6 leading-relaxed">
        Payment card details are processed securely by our payment gateway. We do not store your payment card information.
      </p>

      {/* Section 2 */}
      <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-3">2. How We Use Your Information</h2>
      <p className="mb-3 leading-relaxed">Your information is used to:</p>
      <ul className="list-disc list-inside space-y-2 mb-4 ml-4">
        <li>Process event registrations</li>
        <li>Verify successful payment</li>
        <li>Issue registration confirmations</li>
        <li>Send event reminders and updates</li>
        <li>Provide customer support</li>
        <li>Verify attendance</li>
        <li>Improve our services</li>
        <li>Comply with legal obligations</li>
      </ul>
      <p className="mb-6 leading-relaxed">
        With your consent, we may also send information about future events and promotions.
      </p>

      {/* Section 3 */}
      <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-3">3. Payment Processing</h2>
      <p className="mb-3 leading-relaxed">
        Payments are securely processed by our third-party payment provider.
      </p>
      <p className="mb-6 leading-relaxed">
        We only receive payment status, transaction reference, and information necessary to confirm your registration.
      </p>

      {/* Section 4 */}
      <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-3">4. Sharing of Information</h2>
      <p className="mb-3 leading-relaxed">We do not sell your personal information.</p>
      <p className="mb-3 leading-relaxed">Your information may be shared only with:</p>
      <ul className="list-disc list-inside space-y-2 mb-4 ml-4">
        <li>Payment service providers</li>
        <li>Event partners where necessary</li>
        <li>Government authorities when legally required</li>
        <li>Service providers assisting with event operations</li>
      </ul>
      <p className="mb-6 leading-relaxed">
        All third parties are required to keep your information confidential.
      </p>

      {/* Section 5 */}
      <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-3">5. Data Security</h2>
      <p className="mb-3 leading-relaxed">
        We implement reasonable administrative, technical, and physical safeguards to protect your personal information against unauthorized access, disclosure, alteration, or destruction.
      </p>
      <p className="mb-6 leading-relaxed">
        However, no internet transmission or electronic storage method is completely secure.
      </p>

      {/* Section 6 */}
      <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-3">6. Data Retention</h2>
      <p className="mb-3 leading-relaxed">We retain your information only as long as necessary for:</p>
      <ul className="list-disc list-inside space-y-2 mb-4 ml-4">
        <li>Event administration</li>
        <li>Financial records</li>
        <li>Legal compliance</li>
        <li>Dispute resolution</li>
      </ul>
      <p className="mb-6 leading-relaxed">
        Afterward, your information will be securely deleted or anonymized.
      </p>

      {/* Section 7 */}
      <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-3">7. Photography & Media</h2>
      <p className="mb-3 leading-relaxed">
        During the event, photographs and videos may be taken.
      </p>
      <p className="mb-6 leading-relaxed">
        By attending the event, you consent to the use of your photographs or recordings for marketing, promotional materials, social media, and future event publicity unless you notify us in writing before the event.
      </p>

      {/* Section 8 */}
      <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-3">8. Your Rights</h2>
      <p className="mb-3 leading-relaxed">Subject to applicable laws, you may request to:</p>
      <ul className="list-disc list-inside space-y-2 mb-4 ml-4">
        <li>Access your personal information</li>
        <li>Correct inaccurate information</li>
        <li>Withdraw marketing consent</li>
        <li>Request deletion of your information where legally permissible</li>
      </ul>
      <p className="mb-6 leading-relaxed">
        Requests may be submitted using the contact information below.
      </p>

      {/* Section 9 */}
      <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-3">9. Cookies</h2>
      <p className="mb-3 leading-relaxed">Our website may use cookies to:</p>
      <ul className="list-disc list-inside space-y-2 mb-4 ml-4">
        <li>Keep you logged in</li>
        <li>Remember your preferences</li>
        <li>Improve website performance</li>
        <li>Analyze website usage</li>
      </ul>
      <p className="mb-6 leading-relaxed">
        You may disable cookies in your browser, although certain features may not function properly.
      </p>

      {/* Section 10 */}
      <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-3">10. Third-Party Links</h2>
      <p className="mb-3 leading-relaxed">
        Our website may contain links to third-party websites.
      </p>
      <p className="mb-6 leading-relaxed">
        We are not responsible for the privacy practices or content of those websites.
      </p>

      {/* Section 11 */}
      <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-3">11. Changes to this Privacy Policy</h2>
      <p className="mb-3 leading-relaxed">
        We may update this Privacy Policy from time to time.
      </p>
      <p className="mb-6 leading-relaxed">
        The latest version will always be published on this page.
      </p>

      {/* Section 12 */}
      <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-3">12. Contact Us</h2>
      <p className="mb-4 leading-relaxed">
        If you have any questions regarding this Privacy Policy, please contact:
      </p>
      <div className="bg-gray-50 p-6 rounded-lg border border-gray-200 mb-8">
        <p className="font-semibold text-gray-900 text-lg mb-2">{companyName}</p>
        <div className="space-y-2 text-gray-700">
          <p>
            <span className="font-medium">Email: </span>
            <a href={`mailto:${contactEmail}`} className="text-blue-600 hover:underline">
              {contactEmail}
            </a>
          </p>
          <p>
            <span className="font-medium">Phone: </span>
            <a href={`tel:${contactPhone.replace(/\s+/g, '')}`} className="text-blue-600 hover:underline">
              {contactPhone}
            </a>
          </p>
          <p>
            <span className="font-medium">Address: </span>
            {contactAddress}
          </p>
        </div>
      </div>

      {/* Footer Acknowledgment */}
      <div className="pt-6 border-t border-gray-200">
        <p className=" text-gray-600 italic leading-relaxed">
          By registering for an event or using our website, you acknowledge that you have read and understood this Privacy Policy.
        </p>
      </div>
    </div>

        </LegalLayout>
    );
}

export default PrivacyPolicy;
