
import Layout from "@/components/Layout";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, XCircle, AlertCircle, ChevronRight } from "lucide-react";

const generalRequirements = [
  {
    requirement: "Age",
    detail: "Be at least 17 years old (16 years old with parental consent in some states)",
    icon: CheckCircle2,
  },
  {
    requirement: "Weight",
    detail: "Weigh at least 110 pounds (50 kg)",
    icon: CheckCircle2,
  },
  {
    requirement: "Health",
    detail: "Be in good general health and feeling well on the day of donation",
    icon: CheckCircle2,
  },
  {
    requirement: "Identification",
    detail: "Have a valid ID with photo, date of birth, and signature",
    icon: CheckCircle2,
  },
];

const disqualifyingFactors = [
  {
    factor: "Recent illness",
    description: "Cold, flu, or fever in the past 48 hours",
    icon: XCircle,
  },
  {
    factor: "Low iron levels",
    description: "Hemoglobin levels below minimum requirements",
    icon: XCircle,
  },
  {
    factor: "Certain medications",
    description: "Some antibiotics and blood thinners can disqualify you temporarily",
    icon: XCircle,
  },
  {
    factor: "Recent tattoos or piercings",
    description: "Generally must wait 3-12 months depending on state regulations",
    icon: XCircle,
  },
];

const FAQs = [
  {
    question: "How often can I donate blood?",
    answer: "You can donate whole blood every 56 days (8 weeks). If you donate other blood components like platelets, you may be able to donate more frequently. Platelets can be donated every 7 days, up to 24 times per year."
  },
  {
    question: "Does donating blood hurt?",
    answer: "Most people feel a slight pinch when the needle is inserted, but the actual donation process is usually painless. Our staff is trained to make the experience as comfortable as possible."
  },
  {
    question: "How long does the donation process take?",
    answer: "The entire process takes about one hour from the time you arrive until the time you leave. The actual blood donation only takes about 8-10 minutes."
  },
  {
    question: "What should I eat before donating blood?",
    answer: "Have a healthy meal and drink plenty of fluids before donating. Avoid fatty foods, as they can affect blood test results. Iron-rich foods are recommended before donation."
  },
  {
    question: "Will donating blood make me weak?",
    answer: "Most people feel fine after donating blood. We recommend having a snack and drink after donation, avoiding strenuous activity for the rest of the day, and drinking extra fluids for 48 hours."
  },
  {
    question: "Can I donate if I have high blood pressure or diabetes?",
    answer: "In many cases, yes. If your blood pressure is within acceptable limits on the day of donation and your diabetes is well-controlled with medication, you may still be eligible to donate."
  },
  {
    question: "Can I donate blood if I've had COVID-19?",
    answer: "Yes, but you must be symptom-free for at least 14 days before donating. If you received treatment for COVID-19, additional waiting periods may apply."
  },
  {
    question: "Can I donate if I've recently traveled abroad?",
    answer: "It depends on where you traveled. Travel to certain countries may result in temporary deferrals due to risk of malaria or other infectious diseases. Our staff will evaluate your eligibility based on current guidelines."
  },
];

const Eligibility = () => {
  return (
    <Layout>
      <div className="py-10 md:py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h1 className="text-3xl font-bold text-gray-900">Blood Donation Eligibility</h1>
            <p className="mt-4 text-gray-600 max-w-3xl mx-auto">
              Learn about eligibility requirements for blood donation. Most healthy adults are eligible
              to donate, but certain conditions may temporarily or permanently affect eligibility.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <Card>
              <CardHeader className="bg-green-50">
                <CardTitle className="flex items-center text-green-700">
                  <CheckCircle2 className="h-6 w-6 mr-2 text-green-600" />
                  General Requirements
                </CardTitle>
                <CardDescription>
                  Basic requirements for blood donation eligibility
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <ul className="space-y-4">
                  {generalRequirements.map((item, index) => (
                    <li key={index} className="flex items-start">
                      <item.icon className="h-5 w-5 mr-3 mt-0.5 text-green-600" />
                      <div>
                        <p className="font-medium">{item.requirement}</p>
                        <p className="text-gray-600 text-sm">{item.detail}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="bg-red-50">
                <CardTitle className="flex items-center text-red-700">
                  <XCircle className="h-6 w-6 mr-2 text-red-600" />
                  Temporary Disqualifying Factors
                </CardTitle>
                <CardDescription>
                  Factors that may temporarily prevent you from donating
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <ul className="space-y-4">
                  {disqualifyingFactors.map((item, index) => (
                    <li key={index} className="flex items-start">
                      <item.icon className="h-5 w-5 mr-3 mt-0.5 text-red-600" />
                      <div>
                        <p className="font-medium">{item.factor}</p>
                        <p className="text-gray-600 text-sm">{item.description}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          <div className="mt-16">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <AlertCircle className="h-6 w-6 mr-2 text-amber-500" />
                  Frequently Asked Questions
                </CardTitle>
                <CardDescription>
                  Common questions about blood donation eligibility and process
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible className="w-full">
                  {FAQs.map((faq, index) => (
                    <AccordionItem key={index} value={`item-${index}`}>
                      <AccordionTrigger className="text-left">
                        <div className="flex items-center">
                          <ChevronRight className="h-4 w-4 mr-2 text-crimson-600" />
                          {faq.question}
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="text-gray-600 pl-6">
                        {faq.answer}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>
          </div>

          <div className="bg-blue-50 rounded-lg p-6 mt-12 border border-blue-100">
            <div className="flex items-start">
              <AlertCircle className="h-6 w-6 mr-3 mt-0.5 text-blue-600" />
              <div>
                <h3 className="font-medium text-blue-900">Important Note</h3>
                <p className="text-blue-800 mt-1">
                  These guidelines are general. The final determination of eligibility is made by
                  medical professionals at the donation site. If you have specific questions about
                  your eligibility, please contact your local donation center directly.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Eligibility;
