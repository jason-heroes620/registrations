import LegalLayout from "@/Layouts/LegalLayout";
import { Link } from "@inertiajs/react";

const Terms = () => {
    return (
        <LegalLayout
            title="Terms & Conditions"
            lastUpdated="1 December 2026"
        >
            {/* Your Terms & Conditions content */}

            <div className={`max-w-4xl mx-auto p-6 md:p-8 bg-white text-gray-800 font-sans `}>

                <p className="mb-6 leading-relaxed">
                    Please read these Terms & Conditions carefully before registering for this event. By 
                    registering and completing payment, you acknowledge that you have read, understood, and 
                    agreed to be bound by these Terms & Conditions.
                </p>

                {/* Section 1 */}
                <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-3">1. Registration</h2>
                <ol className="list-decimal list-inside space-y-2 mb-6 ml-4">
                    <li>Registration is only confirmed after full payment has been successfully received.</li>
                    <li>Submission of a registration form without payment does not guarantee participation.</li>
                    <li>The Organiser reserves the right to reject or cancel any registration at its sole discretion.</li>
                    <li>Event spaces may be limited and registrations will be accepted on a first-paid, first-confirmed basis.</li>
                </ol>

                {/* Section 2 */}
                <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-3">2. Eligibility</h2>
                <ol className="list-decimal list-inside space-y-2 mb-6 ml-4">
                    <li>Participants must provide accurate and complete registration information.</li>
                    <li>Participants must meet any age, qualification, or eligibility requirements stated on the event page.</li>
                    <li>Participants under the age of 18 must obtain consent from a parent or legal guardian where applicable.</li>
                </ol>

                {/* Section 3 */}
                <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-3">3. Payment</h2>
                <ol className="list-decimal list-inside space-y-2 mb-6 ml-4">
                    <li>All registration fees are payable in Malaysian Ringgit (MYR) unless otherwise stated.</li>
                    <li>Payment must be made through the payment methods provided on the registration platform.</li>
                    <li>Registration is only considered complete after successful payment confirmation.</li>
                    <li>The Organiser is not responsible for failed transactions caused by payment gateway issues, incorrect payment details, or interruptions beyond its control.</li>
                    <li>Any applicable taxes or processing fees will be displayed before payment confirmation.</li>
                </ol>

                {/* Section 4 */}
                <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-3">4. Confirmation</h2>
                <ol className="list-decimal list-inside space-y-2 mb-6 ml-4">
                    <li>A confirmation email will be sent upon successful registration and payment.</li>
                    <li>Participants are responsible for ensuring that their email address and contact information are accurate.</li>
                    <li>If a confirmation email is not received within a reasonable period, participants should contact the Organiser.</li>
                </ol>

                {/* Section 5 */}
                <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-3">5. Cancellation by Participant</h2>
                <ol className="list-decimal list-inside space-y-2 mb-6 ml-4">
                    <li>Registration fees are generally <strong>non-refundable</strong> unless otherwise stated on the event page.</li>
                    <li>Requests for cancellation must be submitted in writing to the Organiser.</li>
                    <li>If refunds are permitted for a particular event, the applicable refund policy and deadlines stated on the event page shall apply.</li>
                    <li>Failure to attend the event does not entitle the participant to any refund, credit, or transfer unless approved by the Organiser.</li>
                </ol>

                {/* Section 6 */}
                <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-3">6. Event Changes or Cancellation</h2>
                <p className="mb-3 leading-relaxed">The Organiser reserves the right to:</p>
                <ul className="list-disc list-inside space-y-2 mb-4 ml-4">
                    <li>change the event date, venue, schedule, speakers, activities, or programme;</li>
                    <li>postpone or cancel the event due to unforeseen circumstances, including but not limited to force majeure, venue restrictions, safety concerns, natural disasters, government directives, or other circumstances beyond the Organiser's reasonable control.</li>
                </ul>
                <p className="mb-3 leading-relaxed">If the event is cancelled by the Organiser, participants may receive one of the following at the Organiser's discretion:</p>
                <ul className="list-disc list-inside space-y-2 mb-6 ml-4">
                    <li>a full refund;</li>
                    <li>a partial refund after deduction of unrecoverable costs;</li>
                    <li>event credit; or</li>
                    <li>transfer to a rescheduled event.</li>
                </ul>

                {/* Section 7 */}
                <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-3">7. Transfers and Substitutions</h2>
                <ol className="list-decimal list-inside space-y-2 mb-6 ml-4">
                    <li>Registration is personal and may not be transferred without prior written approval from the Organiser.</li>
                    <li>The Organiser reserves the right to approve or reject transfer requests.</li>
                </ol>

                {/* Section 8 */}
                <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-3">8. Participant Responsibilities</h2>
                <p className="mb-3 leading-relaxed">Participants agree to:</p>
                <ul className="list-disc list-inside space-y-2 mb-4 ml-4">
                    <li>comply with all event rules and instructions issued by the Organiser or venue;</li>
                    <li>behave respectfully towards staff, speakers, exhibitors, volunteers, sponsors, and other participants;</li>
                    <li>not engage in unlawful, disruptive, abusive, or unsafe behaviour;</li>
                    <li>comply with all venue safety requirements.</li>
                </ul>
                <p className="mb-6 leading-relaxed">The Organiser reserves the right to remove any participant whose conduct is considered inappropriate without any refund.</p>

                {/* Section 9 */}
                <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-3">9. Photography and Media Consent</h2>
                <p className="mb-3 leading-relaxed">During the event, photographs, videos, livestreams, and recordings may be captured.</p>
                <p className="mb-3 leading-relaxed">By participating, you grant the Organiser permission to use your image, voice, likeness, and recordings for promotional, marketing, social media, website, and future event purposes without compensation.</p>
                <p className="mb-6 leading-relaxed">Participants who do not wish to appear in official media should notify the Organiser before the event.</p>

                {/* Section 10 */}
                <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-3">10. Personal Data</h2>
                <p className="mb-3 leading-relaxed">By registering, you consent to the collection, storage, and processing of your personal information for purposes including:</p>
                <ul className="list-disc list-inside space-y-2 mb-4 ml-4">
                    <li>event registration;</li>
                    <li>communication regarding the event;</li>
                    <li>payment processing;</li>
                    <li>attendance management;</li>
                    <li>customer support; and</li>
                    <li>future event announcements where permitted by applicable law.</li>
                </ul>
                <p className="mb-6 leading-relaxed">Your personal data will be handled in accordance with the Organiser's <Link href="/legal/privacy-policy" target="_blank" className="text-indigo-500 underline italic">Privacy Policy.</Link></p>

                {/* Section 11 */}
                <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-3">11. Health and Safety</h2>
                <p className="mb-3 leading-relaxed">Participants attend the event at their own risk.</p>
                <p className="mb-3 leading-relaxed">Participants are responsible for ensuring they are medically fit to participate in any activities associated with the event.</p>
                <p className="mb-6 leading-relaxed">The Organiser may refuse participation if it reasonably believes that participation may pose a risk to the individual or others.</p>

                {/* Section 12 */}
                <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-3">12. Liability</h2>
                <p className="mb-3 leading-relaxed">To the fullest extent permitted by law:</p>
                <ol className="list-decimal list-inside space-y-2 mb-6 ml-4">
                    <li>The Organiser shall not be liable for any personal injury, illness, accident, loss, theft, or damage to personal property occurring before, during, or after the event.</li>
                    <li>The Organiser is not responsible for travel costs, accommodation expenses, or any indirect losses arising from event changes or cancellation.</li>
                    <li>Participants assume all risks associated with attending the event.</li>
                </ol>

                {/* Section 13 */}
                <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-3">13. Intellectual Property</h2>
                <p className="mb-3 leading-relaxed">All event content, presentations, branding, logos, materials, recordings, and intellectual property remain the property of the Organiser or respective owners.</p>
                <p className="mb-6 leading-relaxed">Participants may not reproduce, distribute, record, or commercially exploit any event materials without prior written permission.</p>

                {/* Section 14 */}
                <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-3">14. Force Majeure</h2>
                <p className="mb-6 leading-relaxed">The Organiser shall not be liable for failure or delay in performing its obligations due to events beyond its reasonable control, including but not limited to natural disasters, pandemics, government restrictions, strikes, civil unrest, acts of terrorism, or utility failures.</p>

                {/* Section 15 */}
                <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-3">15. Amendments</h2>
                <p className="mb-6 leading-relaxed">The Organiser reserves the right to amend these Terms & Conditions at any time. The latest version published on the event registration page shall apply.</p>

                {/* Section 16 */}
                <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-3">16. Governing Law</h2>
                <p className="mb-3 leading-relaxed">These Terms & Conditions shall be governed by and interpreted in accordance with the laws of Malaysia.</p>
                <p className="mb-6 leading-relaxed">Any dispute arising from or relating to these Terms & Conditions shall be subject to the exclusive jurisdiction of the courts of Malaysia.</p>

            </div>
        </LegalLayout>
    );
}

export default Terms;
