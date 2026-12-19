export type Project = {
  id: string;
  department: string;
  title: string;
  format: string;
  slug: string;
  alt: string;
  light: string;
  featured?: boolean;
  brief: string;
  approach: string;
  deliverables: string[];
  sample: { label: string; steps: [string, string][] };
};

export const projects: Project[] = [
  {
    id: "social-media",
    department: "Social Media",
    title: "Raakh",
    format: "Bollywood Film Campaign",
    slug: "raakh",
    light: "#ff5024",
    featured: true,
    alt: "Two faces in the fiery Mumbai skyline above the painted title Raakh",
    brief:
      "Introduce a Hindi thriller about two people who remember the same fire differently. Give viewers a reason to pick a side before they know the plot.",
    approach:
      "Split the key art into two conflicting accounts. One portrait appears at dusk, the other at midnight. The reveal brings both faces into one burning skyline and asks the audience to revisit the first post.",
    deliverables: ["Theatrical key art", "Character posts", "Story poll", "Reveal carousel"],
    sample: {
      label: "Launch sequence",
      steps: [
        ["Teaser", "“She saw the match.” A close crop of her eyes hides the other half of the poster."],
        [
          "Story poll",
          "“He saw the escape. Whose story would you follow?” Choose between the witness and the runaway.",
        ],
        [
          "Reveal",
          "“One city. Two alibis. Raakh.” Swipe from the two portraits to the complete film poster.",
        ],
      ],
    },
  },
  {
    id: "paid-ads",
    department: "Paid Ads",
    title: "Stryde",
    format: "Running Shoe Launch",
    slug: "stryde",
    light: "#dcfc28",
    alt: "Black racing shoe suspended over acid yellow speed trails",
    brief:
      "Introduce a new running shoe to city runners. Find out whether a product detail or a familiar running ritual makes the stronger opening.",
    approach:
      "Hold the shoe, placement and destination constant. Pair one macro shot of the sole with one morning ritual. Compare visits to the size guide before choosing a direction.",
    deliverables: ["Paid social key art", "Two ad hooks", "Retargeting copy", "Test plan"],
    sample: {
      label: "Ad copy",
      steps: [
        [
          "Detail",
          "“Start at the sole.” Open on the lime tread and pull back to the side profile. Explore the shoe.",
        ],
        ["Ritual", "“Beat the first bus.” A streetlight clicks off as a runner laces up. Meet Stryde."],
        [
          "Return",
          "“Still thinking about that first mile?” Bring the size guide into the ad. Find your fit.",
        ],
      ],
    },
  },
  {
    id: "seo",
    department: "SEO",
    title: "Saanjh",
    format: "Boutique Stay Search Guide",
    slug: "saanjh",
    light: "#fc8d56",
    alt: "Sunlight cuts across terracotta arches and a blue pool in a desert courtyard",
    brief:
      "Help travellers decide where to stay in Rajasthan when architecture and quiet evenings matter as much as the room.",
    approach:
      "Start with the questions people ask while planning. Separate the destination guide from the property page, then link each itinerary to the room that fits its pace.",
    deliverables: ["Search intent map", "Guide outline", "Page titles", "Internal link plan"],
    sample: {
      label: "Search journey",
      steps: [
        [
          "Discover",
          "Guide title — A slow weekend in Rajasthan. Follow a courtyard walk from sunrise to the evening market.",
        ],
        [
          "Compare",
          "Article title — Courtyard or terrace? Compare shade, privacy and access before picking a room.",
        ],
        [
          "Choose",
          "Room page — The courtyard suite at Saanjh. Link directly to the ground-floor plan and availability.",
        ],
      ],
    },
  },
  {
    id: "branding",
    department: "Branding",
    title: "Kori",
    format: "Matcha Identity",
    slug: "kori",
    light: "#aad64b",
    alt: "Two deep green Kori matcha tins with a cream leaf symbol and yellow lettering",
    brief: "Make a first tin of matcha feel approachable to someone who has never held a bamboo whisk.",
    approach:
      "Build the identity around three leaves and three plain instructions. The shapes repeat on the lid, the shelf label and the brewing card so a first-time buyer can follow them home.",
    deliverables: ["Wordmark", "Leaf motif", "Tin design", "Brewing card"],
    sample: {
      label: "Identity details",
      steps: [
        [
          "Mark",
          "Three broad leaves fit the curve of the tin. A cropped single leaf becomes the seal on the lid.",
        ],
        [
          "Colour",
          "Forest green holds the type, lemon yellow carries the name and warm cream marks the brewing steps.",
        ],
        [
          "Voice",
          "“Sift a little. Whisk in a zigzag. Pour it your way.” Three lines for the inside of the lid.",
        ],
      ],
    },
  },
  {
    id: "video-motion",
    department: "Video & Motion",
    title: "Parallax",
    format: "Sci-Fi Title Sequence",
    slug: "parallax",
    light: "#ff3737",
    alt: "An astronaut framed by the red rim of a solar eclipse",
    brief:
      "Pitch a short opening sequence for a science-fiction story in which the last transmission arrives after an eclipse.",
    approach:
      "Use the eclipse as the clock. A sliver of red becomes a full ring, spills across the visor and disappears into the title. A single interrupted breath marks the cut.",
    deliverables: ["Key frame", "Motion study", "Title treatment", "Sound direction"],
    sample: {
      label: "Storyboard",
      steps: [
        [
          "00–03s",
          "A thin red arc enters the frame. Let the first sound be the click of a radio switch.",
        ],
        [
          "03–06s",
          "The eclipse clears the helmet. Bring a low pulse forward as the visor catches the light.",
        ],
        [
          "06–09s",
          "Cut the signal. Let the letters drift apart in silence until only the red rim remains.",
        ],
      ],
    },
  },
  {
    id: "3d-banners",
    department: "3D Banners",
    title: "Pulp!",
    format: "Citrus Display Campaign",
    slug: "pulp",
    light: "#ff5981",
    alt: "A bright orange soda can bursts through citrus slices on hot pink",
    brief:
      "Capture the instant a cold citrus soda opens, even in a display placement too small for a full product story.",
    approach:
      "Stage the can on a diagonal and let slices cross the frame in front of it. Keep the lettering clear and reserve the widest splash for the largest placement.",
    deliverables: ["Hero render concept", "Display crops", "Depth layout", "Banner copy"],
    sample: {
      label: "Placement guide",
      steps: [
        [
          "Portrait",
          "Float a slice above the tab. The line “Open for a splash” follows the arc of the spray.",
        ],
        [
          "Square",
          "Centre the lettering and let the fruit break both edges. Shorten the copy to “Get juicy.”",
        ],
        [
          "Wide",
          "Anchor the can on the right. Let the splash lead towards “Meet your squeeze” on the left.",
        ],
      ],
    },
  },
  {
    id: "landing-pages",
    department: "Landing Pages",
    title: "ODO",
    format: "Headphone Product Page",
    slug: "odo",
    light: "#c4d3e6",
    alt: "Black and silver over-ear headphones against a pale studio background",
    brief: "Help a headphone shopper picture the fit before asking them to choose a finish.",
    approach:
      "Open on the silhouette, then move in to the ear cushion and headband. Carry the selected finish down the page so the final product summary matches the first choice.",
    deliverables: ["Page structure", "Hero copy", "Finish selector concept", "Mobile layout"],
    sample: {
      label: "Page copy",
      steps: [
        ["Hero", "“Make room for the music.” See ODO from every angle. Explore the fit."],
        ["Detail", "“Where it rests.” Follow the curve of the headband and look inside the cup."],
        [
          "Choice",
          "“Find your finish.” Compare graphite and silver side by side, then review your selection.",
        ],
      ],
    },
  },
  {
    id: "email-marketing",
    department: "Email Marketing",
    title: "Forma",
    format: "Listening Series Emails",
    slug: "forma",
    light: "#975bff",
    alt: "A reflective chrome ribbon loops over a violet backdrop",
    brief:
      "Invite curious listeners to a small experimental music series and help them plan their first evening.",
    approach:
      "Give each email one job. Use a chrome loop as a recurring visual, then move from an opening invitation to practical arrival details and a take-home playlist.",
    deliverables: ["Welcome flow", "Subject lines", "Preview copy", "Follow-up email"],
    sample: {
      label: "Inbox preview",
      steps: [
        [
          "Invite",
          "“What shape is a sound?” Step inside Forma for an evening of live electronics. Explore the programme.",
        ],
        [
          "Arrival",
          "“Your way into the room.” Find the entrance, the quiet seats and the first set on one map.",
        ],
        [
          "After",
          "“One more listen.” Take the closing set home with a playlist selected for the ride back.",
        ],
      ],
    },
  },
  {
    id: "analytics",
    department: "Analytics",
    title: "Nival",
    format: "Fragrance Discovery Funnel",
    slug: "nival",
    light: "#329aff",
    alt: "A clear blue Nival perfume bottle surrounded by ocean spray",
    brief:
      "Plan how to tell whether visitors who explore fragrance notes are ready to request a sample.",
    approach:
      "Map the journey from a scent card to a confirmed request. Separate opening the form from completing it, and keep an out-of-stock response out of the success event.",
    deliverables: ["Event dictionary", "Funnel map", "Dashboard outline", "QA checklist"],
    sample: {
      label: "Event plan",
      steps: [
        [
          "Discover",
          "notes_view — Fire on the first expansion of a scent card. Include the fragrance ID and entry page.",
        ],
        [
          "Intent",
          "sample_start — Record the opening of the sample form. Keep personal details out of the event.",
        ],
        [
          "Confirm",
          "sample_confirmed — Count one successful request per confirmation ID. Test refreshes and failed submissions.",
        ],
      ],
    },
  },
];

export const numberOf = (index: number) => String(index + 1).padStart(2, "0");
export const wrap = (index: number) => ((index % projects.length) + projects.length) % projects.length;
export const artwork = (p: Project, small = false) => `/art/${p.slug}${small ? "-small" : ""}.webp`;
