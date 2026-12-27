import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, FileText, Mail, MapPin, Calendar, AlertTriangle, Home, ChevronRight } from "lucide-react";
import { useLanguage } from "../contexts/LanguageContext";
import SEOHead from "@/components/SEOHead";
import logo from "../assets/logo.png";

const TermsOfService = () => {
  const { language } = useLanguage();

  const sections = [
    {
      title: language === "en" ? "1. Introduction" : "১. ভূমিকা",
      content:
        language === "en"
          ? `Welcome to AI Sorix. By accessing or using AI Sorix via aisorix.com, you agree to be bound by these Terms & Conditions, our Privacy Policy, and any additional policies we may introduce.`
          : `AI Sorix-এ স্বাগতম। aisorix.com এর মাধ্যমে AI Sorix অ্যাক্সেস বা ব্যবহার করে, আপনি এই শর্তাবলী, আমাদের গোপনীয়তা নীতি এবং আমরা যে কোনো অতিরিক্ত নীতি প্রবর্তন করতে পারি তাতে বাধ্য থাকতে সম্মত হন।`,
      warning:
        language === "en"
          ? "If you do not agree to these terms, you must discontinue use immediately."
          : "আপনি এই শর্তাবলীতে সম্মত না হলে, আপনাকে অবিলম্বে ব্যবহার বন্ধ করতে হবে।",
    },
    {
      title: language === "en" ? "2. Services Provided" : "২. প্রদত্ত সেবা",
      content:
        language === "en"
          ? "AI Sorix provides access to premium AI services including:"
          : "AI Sorix প্রিমিয়াম AI সেবায় অ্যাক্সেস প্রদান করে যার মধ্যে রয়েছে:",
      list: [
        { text: language === "en" ? "Multi-Model AI Chat & Reasoning" : "মাল্টি-মডেল AI চ্যাট ও রিজনিং" },
        { text: language === "en" ? "AI-Powered Code Generation" : "AI-চালিত কোড জেনারেশন" },
        {
          text:
            language === "en" ? "Image Generation (via supported models)" : "ইমেজ জেনারেশন (সমর্থিত মডেলের মাধ্যমে)",
        },
        { text: language === "en" ? "Document Analysis (PDF/Docx)" : "ডকুমেন্ট বিশ্লেষণ (PDF/Docx)" },
      ],
    },
    {
      title: language === "en" ? "3. Subscription Plans & Pricing" : "৩. সাবস্ক্রিপশন প্ল্যান ও মূল্য",
      content:
        language === "en"
          ? "We offer the following subscription tiers (Prices in BDT):"
          : "আমরা নিম্নলিখিত সাবস্ক্রিপশন স্তর অফার করি (মূল্য BDT-তে):",
      list: [
        {
          bold: language === "en" ? "Sorix Basic:" : "সোরিক্স বেসিক:",
          text: "৳499 / " + (language === "en" ? "month" : "মাস"),
        },
        {
          bold: language === "en" ? "Sorix Pro:" : "সোরিক্স প্রো:",
          text: "৳999 / " + (language === "en" ? "month" : "মাস"),
        },
        {
          bold: language === "en" ? "Sorix Premium:" : "সোরিক্স প্রিমিয়াম:",
          text: "৳1,999 / " + (language === "en" ? "month" : "মাস"),
        },
      ],
      note:
        language === "en"
          ? "Prices are inclusive of applicable taxes. We reserve the right to change prices with prior notice."
          : "মূল্য প্রযোজ্য কর সহ। আমরা পূর্ব বিজ্ঞপ্তি সহ মূল্য পরিবর্তনের অধিকার সংরক্ষণ করি।",
    },
    {
      title: language === "en" ? "4. Payment Processing" : "৪. পেমেন্ট প্রক্রিয়াকরণ",
      content:
        language === "en"
          ? "All paid subscriptions are processed exclusively through SSLCommerz, our PCI-DSS compliant payment partner. SSLCommerz supports all major cards (Visa, Mastercard, AMEX, UnionPay), mobile financial services (bKash, Nagad, Rocket, Upay, Tap'n Pay), and net-banking from 20+ Bangladeshi banks."
          : "সমস্ত পেইড সাবস্ক্রিপশন একচেটিয়াভাবে আমাদের PCI-DSS সম্মত পেমেন্ট পার্টনার SSLCommerz-এর মাধ্যমে প্রক্রিয়া করা হয়। SSLCommerz সমস্ত প্রধান কার্ড (Visa, Mastercard, AMEX, UnionPay), মোবাইল ফাইন্যান্সিয়াল সার্ভিস (bKash, Nagad, Rocket, Upay, Tap'n Pay) এবং ২০+ বাংলাদেশী ব্যাংকের নেট-ব্যাংকিং সমর্থন করে।",
      note:
        language === "en"
          ? "Failed payments may result in account suspension until the balance is cleared. All transactions are encrypted end-to-end."
          : "ব্যর্থ পেমেন্টে ব্যালেন্স পরিশোধ না হওয়া পর্যন্ত অ্যাকাউন্ট স্থগিত হতে পারে। সমস্ত লেনদেন এন্ড-টু-এন্ড এনক্রিপ্টেড।",
    },
    {
      title: language === "en" ? "5. Refund & Cancellation" : "৫. রিফান্ড ও বাতিলকরণ",
      list: [
        {
          bold: language === "en" ? "7-Day Refund Guarantee:" : "৭ দিনের রিফান্ড গ্যারান্টি:",
          text:
            language === "en"
              ? "New paid subscriptions are eligible for a refund within 7 days if usage stays at or below 10% of the monthly quota and no premium tool exports have been generated. See our Refund Policy for full details."
              : "নতুন পেইড সাবস্ক্রিপশন ৭ দিনের মধ্যে রিফান্ডের যোগ্য যদি ব্যবহার মাসিক কোটার ১০% বা তার কম থাকে এবং কোনো প্রিমিয়াম টুল এক্সপোর্ট তৈরি না হয়। সম্পূর্ণ বিস্তারিত জানতে আমাদের রিফান্ড নীতি দেখুন।",
        },
        {
          bold: language === "en" ? "Cancellation:" : "বাতিলকরণ:",
          text:
            language === "en"
              ? "You may cancel anytime from Settings → Plans. You retain access until your current billing cycle ends."
              : "আপনি Settings → Plans থেকে যেকোনো সময় বাতিল করতে পারেন। আপনার বর্তমান বিলিং চক্র শেষ না হওয়া পর্যন্ত অ্যাক্সেস থাকবে।",
        },
      ],
    },
    {
      title: language === "en" ? "6. Subscription Auto-Renewal" : "৬. সাবস্ক্রিপশন স্বয়ংক্রিয় নবায়ন",
      content:
        language === "en"
          ? "Paid subscriptions renew automatically so your service is never interrupted. By subscribing, you authorize AI Sorix and SSLCommerz to charge your selected payment method on each renewal date."
          : "পেইড সাবস্ক্রিপশন স্বয়ংক্রিয়ভাবে নবায়ন হয় যাতে আপনার সেবা কখনও বিঘ্নিত না হয়। সাবস্ক্রাইব করে, আপনি প্রতিটি নবায়ন তারিখে আপনার নির্বাচিত পেমেন্ট পদ্ধতি চার্জ করার জন্য AI Sorix এবং SSLCommerz-কে অনুমোদন দেন।",
      list: [
        {
          bold: language === "en" ? "Renewal Cycle:" : "নবায়ন চক্র:",
          text:
            language === "en"
              ? "Monthly plans renew every 30 days; yearly plans renew every 365 days at the then-current published price."
              : "মাসিক প্ল্যান প্রতি ৩০ দিনে নবায়ন হয়; বার্ষিক প্ল্যান প্রতি ৩৬৫ দিনে তখনকার প্রকাশিত মূল্যে নবায়ন হয়।",
        },
        {
          bold: language === "en" ? "Cancelling Auto-Renewal:" : "স্বয়ংক্রিয় নবায়ন বাতিলকরণ:",
          text:
            language === "en"
              ? "You can disable auto-renewal at any time from Settings → Plans. Cancellation takes effect at the end of the current cycle — no further charges will be made."
              : "আপনি Settings → Plans থেকে যেকোনো সময় স্বয়ংক্রিয় নবায়ন নিষ্ক্রিয় করতে পারেন। বাতিলকরণ বর্তমান চক্রের শেষে কার্যকর হয় — আর কোনো চার্জ হবে না।",
        },
        {
          bold: language === "en" ? "Price Changes:" : "মূল্য পরিবর্তন:",
          text:
            language === "en"
              ? "We give at least 30 days' written notice (via email) before any renewal price change."
              : "যেকোনো নবায়ন মূল্য পরিবর্তনের আগে আমরা কমপক্ষে ৩০ দিনের লিখিত নোটিশ (ইমেইলের মাধ্যমে) দিই।",
        },
        {
          bold: language === "en" ? "Failed Renewal:" : "ব্যর্থ নবায়ন:",
          text:
            language === "en"
              ? "If a renewal charge fails, you receive a 3-day grace period to update your payment method before being downgraded to the Free plan."
              : "নবায়ন চার্জ ব্যর্থ হলে, ফ্রি প্ল্যানে ডাউনগ্রেড হওয়ার আগে আপনি পেমেন্ট পদ্ধতি আপডেট করার জন্য ৩-দিনের গ্রেস পিরিয়ড পান।",
        },
        {
          bold: language === "en" ? "Consent at Checkout:" : "চেকআউটে সম্মতি:",
          text:
            language === "en"
              ? "By ticking the consent box at checkout, you confirm you have read and agree to this auto-renewal arrangement along with our Privacy and Refund policies."
              : "চেকআউটে সম্মতি বক্সে টিক দিয়ে, আপনি নিশ্চিত করেন যে আপনি এই স্বয়ংক্রিয় নবায়ন ব্যবস্থা এবং আমাদের প্রাইভেসি ও রিফান্ড নীতি পড়েছেন এবং সম্মত হয়েছেন।",
        },
      ],
    },
    {
      title: language === "en" ? "7. Credit Usage (Fair Use)" : "৭. ক্রেডিট ব্যবহার (ফেয়ার ইউজ)",
      content: language === "en" ? "AI Sorix uses a Credit System:" : "AI Sorix একটি ক্রেডিট সিস্টেম ব্যবহার করে:",
      list: [
        {
          bold: language === "en" ? "Standard Models:" : "স্ট্যান্ডার্ড মডেল:",
          text: language === "en" ? "1x Credits per interaction" : "প্রতি ইন্টারঅ্যাকশনে 1x ক্রেডিট",
        },
        {
          bold: language === "en" ? "Premium Models:" : "প্রিমিয়াম মডেল:",
          text: language === "en" ? "5x - 20x Credits per interaction" : "প্রতি ইন্টারঅ্যাকশনে 5x - 20x ক্রেডিট",
        },
        {
          bold: language === "en" ? "Reset:" : "রিসেট:",
          text:
            language === "en"
              ? "Credits reset monthly. Unused credits do not roll over."
              : "ক্রেডিট মাসিক রিসেট হয়। অব্যবহৃত ক্রেডিট জমা হয় না।",
        },
      ],
    },
    {
      title: language === "en" ? "8. Restrictions on Use" : "৮. ব্যবহারের সীমাবদ্ধতা",
      content: language === "en" ? "You may not:" : "আপনি করতে পারবেন না:",
      list: [
        {
          text:
            language === "en" ? "Use for activities that violate laws." : "আইন লঙ্ঘনকারী কার্যকলাপের জন্য ব্যবহার করা।",
        },
        {
          text:
            language === "en"
              ? "Attempt to reverse-engineer or bypass systems."
              : "সিস্টেম রিভার্স-ইঞ্জিনিয়ার বা বাইপাস করার চেষ্টা করা।",
        },
        { text: language === "en" ? "Share account credentials." : "অ্যাকাউন্ট ক্রেডেনশিয়াল শেয়ার করা।" },
        {
          text:
            language === "en"
              ? "Generate harmful, illegal, or explicit content."
              : "ক্ষতিকর, অবৈধ বা স্পষ্ট বিষয়বস্তু তৈরি করা।",
        },
      ],
      warning:
        language === "en"
          ? "Violations will result in immediate account termination without refund."
          : "লঙ্ঘনের ফলে রিফান্ড ছাড়াই অবিলম্বে অ্যাকাউন্ট বন্ধ হবে।",
    },
    {
      title: language === "en" ? "9. Disclaimer of Warranties" : "৯. ওয়ারেন্টি অস্বীকৃতি",
      content:
        language === "en"
          ? `AI Sorix provides access to third-party AI models on an "as is" basis. We do not guarantee accuracy or uninterrupted service.`
          : `AI Sorix "যেমন আছে" ভিত্তিতে তৃতীয় পক্ষের AI মডেলগুলিতে অ্যাক্সেস প্রদান করে। আমরা নির্ভুলতা বা নিরবচ্ছিন্ন সেবার গ্যারান্টি দিই না।`,
      note:
        language === "en"
          ? "We are not liable for any losses incurred from using our tool."
          : "আমাদের টুল ব্যবহার থেকে সৃষ্ট কোনো ক্ষতির জন্য আমরা দায়ী নই।",
    },
    {
      title: language === "en" ? "10. Governing Law" : "১০. প্রযোজ্য আইন",
      content:
        language === "en"
          ? "These Terms are governed by the laws of Bangladesh. Disputes shall be resolved within the jurisdiction of courts in Dhaka, Bangladesh."
          : "এই শর্তাবলী বাংলাদেশের আইন দ্বারা পরিচালিত। বিরোধ ঢাকা, বাংলাদেশের আদালতের এখতিয়ারে সমাধান করা হবে।",
    },
  ];

  return (
    <div className="min-h-screen bg-background animate-fade-in">
      <SEOHead
        title="Terms of Service | AI Sorix"
        description="Read the AI Sorix Terms of Service covering subscriptions, acceptable use, billing, and user obligations for our global AI workspace."
        path="/terms-of-service"
      />
      {/* Professional Header */}
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-xl border-b border-border/50 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-1.5 group transition-all duration-300 hover:opacity-80">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
              </div>
              <img src={logo} alt="AI Sorix" className="w-7 h-7 sm:w-8 sm:h-8 object-contain" />
              <span className="text-base sm:text-lg brand-wordmark text-foreground">AI Sorix</span>
            </Link>
            <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/50 px-3 py-1.5 rounded-full">
              <Calendar className="w-3.5 h-3.5" />
              <span>{language === "en" ? "Updated: Jan 6, 2026" : "আপডেট: ৬ জানুয়ারি, ২০২৬"}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Breadcrumb */}
      <div className="bg-muted/30 border-b border-border/30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <nav className="flex items-center gap-2 text-sm text-muted-foreground">
            <Link to="/" className="flex items-center gap-1 hover:text-primary transition-colors">
              <Home className="w-3.5 h-3.5" />
              <span>{language === "en" ? "Home" : "হোম"}</span>
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-foreground font-medium">
              {language === "en" ? "Terms of Service" : "সেবার শর্তাবলী"}
            </span>
          </nav>
        </div>
      </div>

      {/* Hero Section */}
      <section className="relative py-10 sm:py-14 lg:py-16 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-cyan-500/5 via-transparent to-transparent" />
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-[100px] opacity-50" />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-2xl gradient-primary mb-5 shadow-glow">
              <FileText className="w-7 h-7 sm:w-8 sm:h-8 text-foreground" />
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground mb-3">
              {language === "en" ? "Terms of Service" : "সেবার শর্তাবলী"}
            </h1>
            <p className="text-muted-foreground text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
              {language === "en"
                ? "Please read these terms carefully before using AI Sorix. By using our services, you agree to be bound by these terms."
                : "AI Sorix ব্যবহার করার আগে অনুগ্রহ করে এই শর্তাবলী সাবধানে পড়ুন। আমাদের সেবা ব্যবহার করে, আপনি এই শর্তাবলী মেনে চলতে সম্মত হন।"}
            </p>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="py-6 sm:py-10 lg:py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="space-y-5 sm:space-y-6">
            {sections.map((section, index) => (
              <article
                key={index}
                className="bg-card border border-border/50 rounded-xl p-5 sm:p-6 lg:p-8 shadow-sm hover:shadow-md hover:border-border transition-all duration-300"
              >
                <h2 className="text-lg sm:text-xl font-bold text-foreground mb-3">{section.title}</h2>
                {section.content && (
                  <p className="text-muted-foreground text-sm sm:text-base leading-relaxed mb-3">{section.content}</p>
                )}
                {section.list && (
                  <ul className="space-y-2.5 mb-3">
                    {section.list.map((item, i) => (
                      <li key={i} className="flex items-start gap-3 text-muted-foreground text-sm sm:text-base">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                        <span>
                          {item.bold && <strong className="text-foreground">{item.bold} </strong>}
                          {item.text}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
                {section.note && (
                  <p className="text-sm text-primary bg-primary/10 rounded-lg p-3 sm:p-4 border border-primary/20">
                    {section.note}
                  </p>
                )}
                {section.warning && (
                  <div className="flex items-start gap-3 text-sm bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-lg p-3 sm:p-4 border border-amber-500/20 mt-3">
                    <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0 mt-0.5" />
                    <span>{section.warning}</span>
                  </div>
                )}
              </article>
            ))}

            {/* Contact Section */}
            <article className="bg-gradient-to-br from-primary/10 via-cyan-500/5 to-background border border-primary/20 rounded-xl p-5 sm:p-6 lg:p-8 shadow-sm">
              <h2 className="text-lg sm:text-xl font-bold text-foreground mb-3">
                {language === "en" ? "11. Contact Us" : "১১. যোগাযোগ করুন"}
              </h2>
              <p className="text-muted-foreground text-sm sm:text-base mb-5">
                {language === "en"
                  ? "For questions, support, or legal notices, contact:"
                  : "প্রশ্ন, সহায়তা বা আইনি নোটিশের জন্য যোগাযোগ করুন:"}
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <a
                  href="mailto:support@aisorix.com"
                  className="flex items-center gap-3 text-foreground hover:text-primary transition-colors group"
                >
                  <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center group-hover:bg-primary/30 transition-colors">
                    <Mail className="w-5 h-5 text-primary" />
                  </div>
                  <span className="text-sm sm:text-base">support@aisorix.com</span>
                </a>
                <div className="flex items-center gap-3 text-foreground">
                  <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                    <MapPin className="w-5 h-5 text-primary" />
                  </div>
                  <span className="text-sm sm:text-base">Uttara, Dhaka 1230</span>
                </div>
              </div>
            </article>
          </div>

          {/* Footer */}
          <div className="mt-10 sm:mt-12 pt-6 border-t border-border/50 flex flex-col sm:flex-row justify-between items-center gap-3 text-center sm:text-left">
            <p className="text-muted-foreground text-xs sm:text-sm">
              © 2026 AI Sorix. {language === "en" ? "All rights reserved." : "সর্বস্বত্ব সংরক্ষিত।"}
            </p>
            <div className="flex items-center gap-4 text-xs sm:text-sm">
              <Link to="/privacy-policy" className="text-muted-foreground hover:text-primary transition-colors">
                {language === "en" ? "Privacy Policy" : "গোপনীয়তা নীতি"}
              </Link>
              <Link to="/cookie-policy" className="text-muted-foreground hover:text-primary transition-colors">
                {language === "en" ? "Cookie Policy" : "কুকি নীতি"}
              </Link>
              <Link to="/refund-policy" className="text-muted-foreground hover:text-primary transition-colors">
                {language === "en" ? "Refund Policy" : "রিফান্ড নীতি"}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default TermsOfService;
