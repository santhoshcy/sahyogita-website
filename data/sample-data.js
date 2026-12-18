/**
 * Placeholder content shown in SAMPLE MODE (before Firebase is configured).
 *
 * Shape must match docs/DATA_MODEL.md exactly.
 * All text here is placeholder. Real content is entered by NGO staff in the admin portal.
 */
"use strict";

window.SG_SAMPLE_DATA = {
  settings: {
    name: "Sahyogita",
    tagline: "Building Lives Together",
    logoUrl: "assets/img/logo.png",
    footerAbout:
      "Sahyogita is a community organisation working with families to build better lives through education, care and support.",
    email: "contact@sahyogita.in",
    phone: "+91 00000 00000",
    whatsapp: "",
    address: "Office address line 1\nCity, State – PIN code",
    mapEmbedUrl: "",
    social: { facebook: "#", instagram: "#", youtube: "#", twitter: "", linkedin: "" },
    registration: [
      { label: "Registered as", value: "Trust / Society – Reg. No. to be added" },
      { label: "80G / 12A", value: "Details to be added" },
    ],
    donation: {
      upiId: "",
      qrUrl: "",
      taxNote: "",
      bank: {},
    },
  },

  home: {
    hero: {
      eyebrow: "Serving communities with compassion, care and commitment",
      title: "Together, we can build a better tomorrow",
      subtitle:
        "A short introduction to Sahyogita goes here – who we are, who we serve and why our work matters, in one or two sentences.",
      imageUrl: "",
    },
    about: {
      title: "Who We Are",
      intro:
        "Write a short introduction to the organisation here: when it started, who founded it, and what drives the work.\n\nA second paragraph can describe the communities served and what has been achieved so far. Aim for 60–120 words in total.",
      imageUrl: "",
    },
    mission: "Our mission statement goes here – what we do every day, in one or two sentences.",
    vision: "Our vision statement goes here – the future we are working towards, in one or two sentences.",
    process: [
      { icon: "travel_explore", title: "Identify needs", text: "We listen to communities to understand what they need most." },
      { icon: "event_note", title: "Plan support", text: "We design practical programmes with local partners." },
      { icon: "volunteer_activism", title: "Provide assistance", text: "Our team and volunteers deliver help on the ground." },
      { icon: "monitoring", title: "Monitor progress", text: "We track results and report openly to our supporters." },
    ],
    transparency: {
      intro: "We believe every rupee entrusted to us must be accounted for. Our reports are open to everyone.",
      items: [
        { icon: "account_balance", title: "Financial reports", text: "Yearly income and expenditure summaries." },
        { icon: "description", title: "Annual reports", text: "What we did, where, and for whom." },
        { icon: "verified", title: "Accountability", text: "Registered organisation with audited accounts." },
      ],
    },
    cta: {
      title: "Be a part of something meaningful",
      text: "Your time, skills or contribution can change a life. Join us as a supporter or volunteer.",
    },
  },

  programs: [
    { id: "p1", order: 1, published: true, icon: "school", title: "Education Support", summary: "Describe this programme in 20–40 words: what it does and who benefits." },
    { id: "p2", order: 2, published: true, icon: "child_care", title: "Child Welfare", summary: "Describe this programme in 20–40 words: what it does and who benefits." },
    { id: "p3", order: 3, published: true, icon: "medical_services", title: "Healthcare Support", summary: "Describe this programme in 20–40 words: what it does and who benefits." },
    { id: "p4", order: 4, published: true, icon: "woman", title: "Women Empowerment", summary: "Describe this programme in 20–40 words: what it does and who benefits." },
    { id: "p5", order: 5, published: true, icon: "payments", title: "Financial Assistance", summary: "Describe this programme in 20–40 words: what it does and who benefits." },
    { id: "p6", order: 6, published: true, icon: "groups", title: "Community Development", summary: "Describe this programme in 20–40 words: what it does and who benefits." },
  ],

  impact: [
    { id: "i1", order: 1, published: true, icon: "school", value: "000+", label: "Children supported" },
    { id: "i2", order: 2, published: true, icon: "family_restroom", value: "000+", label: "Families assisted" },
    { id: "i3", order: 3, published: true, icon: "assignment", value: "00", label: "Active projects" },
    { id: "i4", order: 4, published: true, icon: "diversity_3", value: "00+", label: "Team & volunteers" },
  ],

  projects: [
    { id: "pr1", order: 1, published: true, title: "Project title goes here", location: "Location", stage: "ongoing", summary: "A 30–60 word summary of the project: the problem, what is being done and who benefits.", imageUrl: "" },
    { id: "pr2", order: 2, published: true, title: "Project title goes here", location: "Location", stage: "ongoing", summary: "A 30–60 word summary of the project: the problem, what is being done and who benefits.", imageUrl: "" },
    { id: "pr3", order: 3, published: true, title: "Project title goes here", location: "Location", stage: "completed", summary: "A 30–60 word summary of the project: the problem, what is being done and who benefits.", imageUrl: "" },
  ],

  stories: [
    { id: "s1", order: 1, published: true, category: "Education", title: "Story headline", personName: "First name", text: "A 60–120 word story about one person or family whose life changed. Use first names only and get their consent.", imageUrl: "" },
    { id: "s2", order: 2, published: true, category: "Empowerment", title: "Story headline", personName: "First name", text: "A 60–120 word story about one person or family whose life changed. Use first names only and get their consent.", imageUrl: "" },
    { id: "s3", order: 3, published: true, category: "Healthcare", title: "Story headline", personName: "First name", text: "A 60–120 word story about one person or family whose life changed. Use first names only and get their consent.", imageUrl: "" },
  ],

  team: [
    { id: "t1", order: 1, published: true, group: "leadership", name: "Founder Name", role: "Founder & Director", bio: "A 20–40 word introduction.", photoUrl: "" },
    { id: "t2", order: 2, published: true, group: "leadership", name: "Member Name", role: "Head of Programmes", bio: "A 20–40 word introduction.", photoUrl: "" },
    { id: "t3", order: 3, published: true, group: "leadership", name: "Member Name", role: "Finance & Governance", bio: "A 20–40 word introduction.", photoUrl: "" },
    { id: "t4", order: 4, published: true, group: "leadership", name: "Member Name", role: "Community Outreach", bio: "A 20–40 word introduction.", photoUrl: "" },
  ],

  gallery: [],

  news: [
    { id: "n1", published: true, type: "event", date: "2027-01-26", location: "Location", title: "Upcoming event title", summary: "A 30–60 word summary of the event: what, where and who should come.", imageUrl: "" },
    { id: "n2", published: true, type: "news", date: "2026-12-18", title: "News headline goes here", summary: "A 30–60 word summary of the news or update.", imageUrl: "" },
    { id: "n3", published: true, type: "news", date: "2026-12-01", title: "News headline goes here", summary: "A 30–60 word summary of the news or update.", imageUrl: "" },
  ],
};
