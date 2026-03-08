
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Blood type compatibility data
const bloodTypeCompatibility = {
  "A+": {
    canDonateTo: ["A+", "AB+"],
    canReceiveFrom: ["A+", "A-", "O+", "O-"]
  },
  "A-": {
    canDonateTo: ["A+", "A-", "AB+", "AB-"],
    canReceiveFrom: ["A-", "O-"]
  },
  "B+": {
    canDonateTo: ["B+", "AB+"],
    canReceiveFrom: ["B+", "B-", "O+", "O-"]
  },
  "B-": {
    canDonateTo: ["B+", "B-", "AB+", "AB-"],
    canReceiveFrom: ["B-", "O-"]
  },
  "AB+": {
    canDonateTo: ["AB+"],
    canReceiveFrom: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]
  },
  "AB-": {
    canDonateTo: ["AB+", "AB-"],
    canReceiveFrom: ["A-", "B-", "AB-", "O-"]
  },
  "O+": {
    canDonateTo: ["A+", "B+", "AB+", "O+"],
    canReceiveFrom: ["O+", "O-"]
  },
  "O-": {
    canDonateTo: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
    canReceiveFrom: ["O-"]
  }
};

const bloodTypes = Object.keys(bloodTypeCompatibility);

const BloodTypeInfo = () => {
  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-gray-900">Blood Type Compatibility</h2>
          <p className="mt-4 text-lg text-gray-600 max-w-3xl mx-auto">
            Understanding blood type compatibility is crucial for both donors and recipients. 
            Select your blood type to see who you can donate to and receive from.
          </p>
        </div>

        <Tabs defaultValue="A+" className="max-w-3xl mx-auto">
          <TabsList className="grid grid-cols-4 md:grid-cols-8 mb-8">
            {bloodTypes.map((type) => (
              <TabsTrigger 
                key={type} 
                value={type}
                className="data-[state=active]:bg-crimson-600 data-[state=active]:text-white"
              >
                {type}
              </TabsTrigger>
            ))}
          </TabsList>
          
          {bloodTypes.map((type) => (
            <TabsContent key={type} value={type} className="mt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader className="bg-green-50">
                    <CardTitle className="text-green-700">You Can Donate To</CardTitle>
                    <CardDescription>Blood types that can receive your blood</CardDescription>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {bloodTypeCompatibility[type as keyof typeof bloodTypeCompatibility].canDonateTo.map((compatibleType) => (
                        <div 
                          key={compatibleType} 
                          className="bg-green-100 text-green-800 rounded-full px-3 py-1 text-center font-semibold"
                        >
                          {compatibleType}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="bg-blue-50">
                    <CardTitle className="text-blue-700">You Can Receive From</CardTitle>
                    <CardDescription>Blood types you can receive</CardDescription>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {bloodTypeCompatibility[type as keyof typeof bloodTypeCompatibility].canReceiveFrom.map((compatibleType) => (
                        <div 
                          key={compatibleType} 
                          className="bg-blue-100 text-blue-800 rounded-full px-3 py-1 text-center font-semibold"
                        >
                          {compatibleType}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </section>
  );
};

export default BloodTypeInfo;
