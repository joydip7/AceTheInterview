const { GoogleGenAI } = require("@google/genai");
const { z } = require("zod");
const { zodToJsonSchema } = require("zod-to-json-schema");

const ai = new GoogleGenAI({
  apiKey: process.env.GOOGLE_GENAI_API_KEY,
});

const interviewReportSchema = z.object({
  matchScore: z
    .number()
    .describe(
      "A score indicating how well the candidate's resume and self-description match the job description, on a scale of 0 to 100",
    ),
  technicalQuestions: z
    .array(
      z.object({
        question: z
          .string()
          .describe("The technical question can be asked in the interview"),
        intention: z
          .string()
          .describe("The intention of interviewer behind asking this question"),
        answer: z
          .string()
          .describe(
            "How to answer this question, what points to cover, what approach to take while answering this question",
          ),
      }),
    )
    .describe(
      "Technical questions that can be asked in the interview based on the job description and resume",
    ),
  behavioralQuestions: z
    .array(
      z.object({
        question: z
          .string()
          .describe("The behavioral question can be asked in the interview"),
        intention: z
          .string()
          .describe("The intention of interviewer behind asking this question"),
        answer: z
          .string()
          .describe(
            "How to answer this question, what points to cover, what approach to take while answering this question",
          ),
      }),
    )
    .describe(
      "Behavioral questions that can be asked in the interview based on the job description and resume",
    ),
  skillGaps: z
    .array(
      z.object({
        skill: z
          .string()
          .describe("The skill that is missing or needs improvement"),
        severity: z
          .enum(["low", "medium", "high"])
          .describe("The severity of the skill gap"),
      }),
    )
    .describe(
      "List of skill gaps based on the job description and resume, along with their severity",
    ),
  preparationPlan: z
    .array(
      z.object({
        day: z
          .number()
          .describe(
            "The day number in the preparation plan, e.g., Day 1, Day 2, etc.",
          ),
        focus: z
          .string()
          .describe(
            "The main focus of preparation for that day, e.g., technical questions, behavioral questions, or skill improvement",
          ),
        tasks: z
          .array(z.string())
          .describe(
            "List of tasks to be completed on that day for preparation",
          ),
      }),
    )
    .describe(
      "A day-wise preparation plan for the interview based on the job description and resume",
    ),
    title: z.string().describe("The title of the job position"),

});

async function generateInterviewReport({
  resume,
  selfDescription,
  jobDescription,
}) {
  const prompt = `
Analyze the candidate profile.

Generate:

- matchScore (0-100)
- 5 technical questions
- 5 behavioral questions
- 3-5 skill gaps
For skillGaps severity use ONLY:

"low"
"medium"
"high"

Use lowercase only.
- 7 day preparation plan
- title (The job title/position based on the job description, e.g. "Software Engineer" or "Backend Developer")

Resume:
${resume}

Self Description:
${selfDescription}

Job Description:
${jobDescription}
`;
  let attempts = 3;

  while (attempts > 0) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: {
              matchScore: {
                type: "NUMBER",
              },
              technicalQuestions: {
                type: "ARRAY",
                items: {
                  type: "OBJECT",
                  properties: {
                    question: { type: "STRING" },
                    intention: { type: "STRING" },
                    answer: { type: "STRING" },
                  },
                  required: ["question", "intention", "answer"],
                },
              },
              behavioralQuestions: {
                type: "ARRAY",
                items: {
                  type: "OBJECT",
                  properties: {
                    question: { type: "STRING" },
                    intention: { type: "STRING" },
                    answer: { type: "STRING" },
                  },
                  required: ["question", "intention", "answer"],
                },
              },
              skillGaps: {
                type: "ARRAY",
                items: {
                  type: "OBJECT",
                  properties: {
                    skill: { type: "STRING" },
                    severity: {
                      type: "STRING",
                      enum: ["low", "medium", "high"],
                    },
                  },
                  required: ["skill", "severity"],
                },
              },
              preparationPlan: {
                type: "ARRAY",
                items: {
                  type: "OBJECT",
                  properties: {
                    day: { type: "NUMBER" },
                    focus: { type: "STRING" },
                    tasks: {
                      type: "ARRAY",
                      items: {
                        type: "STRING",
                      },
                    },
                  },
                  required: ["day", "focus", "tasks"],
                },
              },
              title: {
                type: "STRING",
              },
            },
            required: [
              "matchScore",
              "technicalQuestions",
              "behavioralQuestions",
              "skillGaps",
              "preparationPlan",
              "title",
            ],
          },
        },
      });

      let text = response.text;

      text = text
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/\s*```$/, "")
        .trim();

      const report = JSON.parse(text);

      console.log("===== RAW GEMINI TEXT =====");
      console.log(text);

      console.log("===== PARSED REPORT =====");
      console.dir(report, { depth: null });

      const validated = interviewReportSchema.safeParse(report);

      if (!validated.success) {
        console.log("Schema validation failed:", validated.error.format());
        return null;
      }

      console.log("Schema Validation Passed ✅");
      console.log(JSON.stringify(validated.data, null, 2));
      return validated.data;
    } catch (error) {
      attempts--;

      console.log(`Gemini Error. Retrying... Attempts left: ${attempts}`);

      if (attempts === 0) {
        console.error("Gemini Error:", error.message);
        return null;
      }

      await new Promise((resolve) => setTimeout(resolve, 3000));
    }
  }
}
module.exports = generateInterviewReport;
