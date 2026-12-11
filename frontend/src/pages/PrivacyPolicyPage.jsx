import React from 'react';
import { Link } from 'react-router-dom';
import SeoHead from '../components/SeoHead';

export default function PrivacyPolicyPage() {
  return (
    <div className="sen-page">
      <SeoHead
        title="Privacy Policy | Senchola Technology Solutions"
        description="Privacy Policy for senchola.com covering data collection, log files, cookies, CCPA rights, GDPR rights, and children's privacy."
        canonicalPath="/privacy-policy"
      />

      <section className="sen-subpage-hero">
        <div className="sen-container">
          <nav className="sen-breadcrumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link> / <span>Privacy Policy</span>
          </nav>
          <h1>Privacy Policy</h1>
          <p>How Senchola Technology Solutions collects, protects, and uses personal information.</p>
        </div>
      </section>

      <section className="sen-subpage-body">
        <div className="sen-container">
          <div className="sen-prose-block" data-reveal>
          <h2>Privacy Policy for Senchola Technology Solutions</h2>
          <p>
            At senchola.com, accessible from https://senchola.com, one of our main priorities is the privacy of our
            visitors. This Privacy Policy document contains types of information that is collected and recorded by
            senchola.com and how we use it. If you have additional questions or require more information about our
            Privacy Policy, do not hesitate to contact us.
          </p>
          <p>
            This Privacy Policy applies only to our online activities and is valid for visitors to our website with
            regards to the information that they shared and/or collected in senchola.com. This policy is not applicable
            to any information collected offline or via channels other than this website.
          </p>

          <h3>Consent</h3>
          <p>By using our website, you hereby consent to our Privacy Policy and agree to its terms.</p>

          <h3>Information We Collect</h3>
          <p>
            The personal information that you are asked to provide, and the reasons why you are asked to provide it,
            will be made clear to you at the point we ask you to provide your personal information. If you contact us
            directly, we may receive additional information about you such as your name, email address, phone number,
            the contents of the message and/or attachments you may send us, and any other information you may choose to
            provide.
          </p>

          <h3>How We Use Your Information</h3>
          <ul>
            <li>Provide, operate, and maintain our website</li>
            <li>Improve, personalize, and expand our website</li>
            <li>Understand and analyze how you use our website</li>
            <li>Develop new products, services, features, and functionality</li>
            <li>Communicate with you for customer service, updates, and project consultations</li>
            <li>Find and prevent fraud and enforce security controls</li>
          </ul>

          <h3>Log Files</h3>
          <p>
            senchola.com follows a standard procedure of using log files. Information collected includes IP addresses,
            browser type, ISP, date and time stamp, referring/exit pages, and click counts. These are not linked to any
            information that is personally identifiable.
          </p>

          <h3>CCPA Privacy Rights</h3>
          <p>
            California consumers have the right to request disclosure of collected personal data, request deletion of
            personal data, and request that a business not sell personal data. We respond within one month.
          </p>

          <h3>GDPR Data Protection Rights</h3>
          <p>
            Every user is entitled to the right to access, rectification, erasure, restriction of processing, objection
            to processing, and data portability. If you would like to exercise any of these rights, contact{' '}
            <a href="mailto:Sales@senchola.com">Sales@senchola.com</a>.
          </p>

          <h3>Children&apos;s Information</h3>
          <p>
            senchola.com does not knowingly collect any Personal Identifiable Information from children under the age of
            13.
          </p>
          </div>
        </div>
      </section>
    </div>
  );
}
