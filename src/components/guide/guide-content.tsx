import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CalendarPlus,
  CircleHelp,
  Compass,
  FileText,
  HandCoins,
  Landmark,
  LayoutDashboard,
  ListChecks,
  Receipt,
  Scale,
  Smartphone,
  Table2,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PageHeader } from "@/components/common/page-header";

type Section = {
  id: string;
  title: string;
  icon: LucideIcon;
  /** The page this section is about, linked from its header. */
  page?: { href: string; label: string };
  body: React.ReactNode;
};

/**
 * The in-app manual. Officers only see what they can actually do; treasurers
 * see that plus their own sections. Button and field names are quoted in bold
 * exactly as they appear on screen, so when a label changes, change it here.
 */
export function GuideContent({
  isTreasurer,
  ocrEnabled,
}: {
  isTreasurer: boolean;
  ocrEnabled: boolean;
}) {
  const everyone = everyoneSections(ocrEnabled);
  const treasurer = isTreasurer ? treasurerSections(ocrEnabled) : [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Guide"
        description={
          isTreasurer
            ? "How to run the club's money through this site, from receipts to bank reconciliation"
            : "How to get reimbursed, log spending, and see where the budget stands"
        }
      />

      <div className="grid items-start gap-6 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-10">
        <nav
          aria-label="Guide contents"
          className="surface space-y-5 p-4 lg:sticky lg:top-0"
        >
          <Contents
            label={isTreasurer ? "For everyone" : "Contents"}
            sections={everyone}
          />
          {isTreasurer && (
            <Contents label="For the treasurer" sections={treasurer} />
          )}
        </nav>

        <div className="max-w-3xl space-y-6">
          {everyone.map((s) => (
            <GuideSection key={s.id} section={s} />
          ))}
          {treasurer.map((s) => (
            <GuideSection key={s.id} section={s} treasurerOnly />
          ))}
        </div>
      </div>
    </div>
  );
}

function everyoneSections(ocrEnabled: boolean): Section[] {
  return [
    {
      id: "basics",
      title: "The basics",
      icon: Compass,
      body: (
        <>
          <p>
            Everything here belongs to one <B>semester</B>. The semester has a
            total budget, split into <B>categories</B>. Each purchase is filed
            under a category, and can also be tagged to an <B>event</B> so you
            can see what that event cost.
          </p>
          <p>
            Once the club has more than one semester, pick an older one at the
            top of the menu to look through its records. It&apos;s read-only and
            only changes what you see, not what anyone else sees.
          </p>
          <p>There are two kinds of account:</p>
          <Terms
            items={[
              [
                "Officer",
                "Can view every page except Settings, submit reimbursements, and add expenses. New accounts start here.",
              ],
              [
                "Treasurer",
                "Can do all of that, plus approve and pay reimbursements, write checks, record deposits, and change settings.",
              ],
            ]}
          />
          <p>Your role is shown under your name in the menu.</p>
        </>
      ),
    },
    {
      id: "get-reimbursed",
      title: "Get reimbursed",
      icon: Receipt,
      page: { href: "/reimbursements", label: "Reimbursements" },
      body: (
        <>
          <p>Bought something for the club with your own money? Submit it here.</p>
          <Steps>
            <li>
              On the Reimbursements page, click <B>Submit reimbursement</B>.
            </li>
            <li>
              Add a photo of the receipt: choose an image, or use{" "}
              <B>Scan with camera</B>.
              {ocrEnabled &&
                " The site reads the receipt and fills in the description, amount, and date. Check them, since it can misread."}
            </li>
            <li>
              Check <B>Member / paid to</B>. It starts as you. If someone else
              paid, enter their name, spelled the same way each time so their
              reimbursements are grouped together.
            </li>
            <li>
              Pick a <B>Category</B> (required), and an <B>Event</B> if it was
              for one.
            </li>
            <li>
              Click <B>Submit</B>. It appears in the table as Pending.
            </li>
          </Steps>
          <p>The status tells you where your money is:</p>
          <Terms
            items={[
              ["Pending", "Submitted, waiting for the treasurer."],
              ["Approved", "The treasurer has approved it but not paid it yet."],
              [
                "Fronted",
                "The treasurer paid you personally, for example over Venmo. You're done; the club now owes the treasurer.",
              ],
              ["Paid", "Settled by a club check. The check number is shown."],
            ]}
          />
          <Note>
            You can edit or delete your own reimbursement from its{" "}
            <B>⋯</B> menu until it&apos;s been fronted or paid. If you forgot the
            receipt, click <B>Add</B> in the Receipt column. Click a receipt to
            see it full size or replace it.
          </Note>
        </>
      ),
    },
    {
      id: "budget",
      title: "Read the budget and add expenses",
      icon: Table2,
      page: { href: "/budget", label: "Budget" },
      body: (
        <>
          <p>
            The grid has one row per category and one column per week.{" "}
            <B>% Left</B> turns yellow below 40% and red below 20%.
          </p>
          <p>
            Most spending gets here by itself. A reimbursement counts as soon as
            it&apos;s submitted, and a check counts when it&apos;s recorded.
            Use <B>Add expense</B> only for spending that will never be
            submitted as a reimbursement or recorded as a check.
          </p>
          <Steps>
            <li>
              Click <B>Add expense</B>, or click a cell in the grid to start
              with that category and week filled in.
            </li>
            <li>
              Fill in the amount, date, description, and payment method. Leave{" "}
              <B>Week</B> empty to place it by date.
            </li>
            <li>
              Click <B>Save</B>.
            </li>
          </Steps>
          <Note tone="warning">
            Don&apos;t add an expense for something that&apos;s already a
            reimbursement or a check, or it will count twice. If you make
            a mistake, the treasurer can edit or delete it under{" "}
            <B>Added expenses</B> below the grid.
          </Note>
        </>
      ),
    },
    {
      id: "dashboard",
      title: "Read the dashboard",
      icon: LayoutDashboard,
      page: { href: "/", label: "Dashboard" },
      body: (
        <>
          <p>
            The dashboard answers two different questions: how much of the
            budget is left, and how much cash the club has.
          </p>
          <Terms
            items={[
              [
                "Available to spend",
                "Total budget plus Venmo collections, minus everything spent so far.",
              ],
              [
                "Pace",
                "Compares spending with how much of the semester has passed. “Ahead of pace” means money is going faster than a steady rate.",
              ],
              [
                "Expected bank balance",
                "What the bank should show: opening balance, plus deposits, minus cleared checks.",
              ],
              [
                "True available cash",
                "The expected bank balance minus checks that haven't cleared yet.",
              ],
              [
                "Needs attention",
                "Things waiting on someone, such as pending reimbursements or a category over budget. Click one to go to it.",
              ],
            ]}
          />
        </>
      ),
    },
    {
      id: "look-up",
      title: "Look things up",
      icon: CalendarDays,
      page: { href: "/calendar", label: "Calendar" },
      body: (
        <>
          <Terms
            items={[
              ["Calendar", "Every event by month or as a list, with what each one has cost. Click an event to see its cost against the category budgets."],
              ["Checks", "Every payment the club has made, and whether it cleared."],
              ["Deposits", "Money taken to the bank."],
              ["Venmo", "Money collected on Venmo, and payments made from it."],
              ["Membership", "The roster, and who has paid dues."],
            ]}
          />
          <p>
            On Checks, Reimbursements, and Membership, click a column heading to
            sort, or use the row beneath it to filter. <B>Export CSV</B> on
            those pages and on Budget downloads a spreadsheet.
          </p>
        </>
      ),
    },
  ];
}

function treasurerSections(ocrEnabled: boolean): Section[] {
  return [
    {
      id: "routine",
      title: "A weekly routine",
      icon: ListChecks,
      body: (
        <>
          <p>Doing these in order keeps the numbers right:</p>
          <Steps>
            <li>
              Review pending reimbursements, then{" "}
              <A href="#pay-reimbursements">pay them</A>.
            </li>
            <li>
              Record any <A href="#checks">checks and other payments</A> you
              made.
            </li>
            <li>
              Record <A href="#deposits">deposits</A> and{" "}
              <A href="#venmo">Venmo collections</A>.
            </li>
            <li>
              Import the bank&apos;s history to{" "}
              <A href="#clear-checks">mark checks cleared</A>.
            </li>
            <li>
              <A href="#reconcile">Reconcile</A> against the real bank balance.
            </li>
          </Steps>
        </>
      ),
    },
    {
      id: "pay-reimbursements",
      title: "Approve and pay reimbursements",
      icon: HandCoins,
      page: { href: "/reimbursements", label: "Reimbursements" },
      body: (
        <>
          <p>
            Click a receipt to check it at full size. To approve, tick the rows, then choose <B>Status</B> →{" "}
            <B>Mark approved</B>. The same bar changes the category or event of
            several rows at once. Then pay one of these ways:
          </p>
          <H>With a club check</H>
          <Steps>
            <li>
              On an approved row, click <B>Pay</B> → <B>Club check to …</B>.
              This records one check covering all of that member&apos;s approved
              reimbursements and marks them Paid right away.
            </li>
            <li>
              On the Checks page, edit the new check and replace its temporary
              number (it starts with <B>R-</B>) with the real one. Without the
              real number, the bank import can&apos;t match it.
            </li>
          </Steps>
          <p>
            To choose exactly which reimbursements a check covers, use{" "}
            <B>New check / payment</B> on the Checks page and tick them under{" "}
            <B>Pay reimbursements</B>.
          </p>
          <H>With your own money</H>
          <Steps>
            <li>
              Pay the member yourself, then click <B>Pay</B> →{" "}
              <B>I paid them myself</B>. For several people at once, tick the
              rows and use the button in the bar.
            </li>
            <li>
              Choose how you paid and click <B>Mark as paid by me</B>. The rows
              become Fronted, and the club owes you.
            </li>
            <li>
              When you&apos;re ready to be repaid, click{" "}
              <B>Write check to myself</B> in the banner at the top. One check
              covers what you fronted plus your own purchases.
            </li>
          </Steps>
          <Note>
            The site only keeps records. It doesn&apos;t send Venmos or print
            checks, so you still have to pay people yourself.
          </Note>
        </>
      ),
    },
    {
      id: "checks",
      title: "Record checks and payments",
      icon: FileText,
      page: { href: "/checks", label: "Checks" },
      body: (
        <>
          <p>
            Record every payment made with club money here, including wires,
            credit card, and payments from the club&apos;s Venmo.
          </p>
          <Steps>
            <li>
              Click <B>New check / payment</B>.
            </li>
            <li>
              Enter the check or reference number, payment method, description,
              recipient, amount, and date.
            </li>
            <li>
              Pick a <B>Category</B>, or tick the reimbursements this check
              pays. Those already have categories, so you don&apos;t choose one.
            </li>
            <li>
              Click <B>Save</B>. It&apos;s added to the budget for you.
            </li>
          </Steps>
          {ocrEnabled && (
            <>
              <H>Several checks at once</H>
              <p>
                Click <B>Scan checks</B> and upload one flat, well-lit photo of
                all the checks. The site fills in a form for each and matches
                checks to open reimbursements where it can. Go through every
                form, fix any mistakes, then save them all together.
              </p>
            </>
          )}
          <Note>
            Deleting a check removes its spending from the budget. If it paid
            reimbursements, they go back to being owed.
          </Note>
        </>
      ),
    },
    {
      id: "clear-checks",
      title: "Mark checks cleared",
      icon: Landmark,
      page: { href: "/checks", label: "Checks" },
      body: (
        <>
          <p>
            A check has cleared once the bank has paid it. Until then the money
            is still in the account but already promised.
          </p>
          <Steps>
            <li>
              Download the account history as a CSV from the bank&apos;s
              website.
            </li>
            <li>
              On the Checks page, click <B>Import cleared</B> and upload it.
              Files that overlap with earlier ones are fine.
            </li>
            <li>
              Read the summary. Checks whose number or amount doesn&apos;t match
              are listed but not changed. Correct them and import again.
            </li>
            <li>
              If the bank paid checks that aren&apos;t on the site, click{" "}
              <B>Add it</B> or <B>Add them</B> and fill in who each was to and
              what for.
            </li>
          </Steps>
          <Note>
            The import only handles paper checks. For wires, credit card, and
            other payments, click <B>Edit</B> and tick <B>Mark as cleared</B>.
            Venmo payments don&apos;t need it, since they never touch the bank.
          </Note>
        </>
      ),
    },
    {
      id: "deposits",
      title: "Record deposits",
      icon: Landmark,
      page: { href: "/deposits", label: "Deposits" },
      body: (
        <p>
          After taking cash or checks to the bank, enter the amount and date and
          click <B>Add deposit</B>. This raises the expected bank balance and
          lowers the undeposited money shown on the dashboard. It doesn&apos;t
          change the budget.
        </p>
      ),
    },
    {
      id: "venmo",
      title: "Track Venmo",
      icon: Smartphone,
      page: { href: "/venmo", label: "Venmo" },
      body: (
        <>
          <p>The club&apos;s Venmo is kept separate from the bank account.</p>
          <Terms
            items={[
              [
                "Money in",
                <>
                  Fill in <B>Log Venmo collection</B>, for example for ticket
                  sales. It adds to what&apos;s available to spend.
                </>,
              ],
              [
                "Money out",
                <>
                  Record it on the Checks page with Venmo as the payment method.
                  It then shows up here and lowers the balance.
                </>,
              ],
            ]}
          />
        </>
      ),
    },
    {
      id: "reconcile",
      title: "Reconcile with the bank",
      icon: Scale,
      page: { href: "/#reconciliation", label: "Reconciliation" },
      body: (
        <>
          <p>This checks that the site and the bank agree.</p>
          <Steps>
            <li>
              Import cleared checks and record all deposits first, or the
              numbers won&apos;t line up.
            </li>
            <li>
              At the bottom of the dashboard, enter the{" "}
              <B>Actual bank balance</B> from the bank&apos;s website and click{" "}
              <B>Record</B>.
            </li>
            <li>
              If there&apos;s a difference, look for a deposit or payment
              missing from the site, a check not marked cleared, or a wrong
              amount.
            </li>
          </Steps>
          <Note>
            The difference is always measured against today&apos;s expected
            balance, so an old reconciliation can look off after new activity.
            Record a fresh one.
          </Note>
        </>
      ),
    },
    {
      id: "calendar-members",
      title: "Manage events and members",
      icon: Users,
      page: { href: "/members", label: "Membership" },
      body: (
        <>
          <H>Events</H>
          <p>
            On the Calendar page, use <B>Import CSV</B> to load the social
            calendar from Google Sheets, or <B>Add event</B> for a single one.
            Importing again updates events with the same date and name. An event
            whose date or name changed in the sheet comes in as a new one, so
            delete the old one.
          </p>
          <H>Members and dues</H>
          <Steps>
            <li>
              On the Membership page, <B>Import CSV</B> to load the roster.
              Importing again never changes payment status.
            </li>
            <li>
              Set <B>Dues per member</B> and click <B>Save</B>.
            </li>
            <li>
              As people pay, tick their names, choose a status, and click{" "}
              <B>Apply</B>. For an unusual amount, use <B>Edit</B> on that
              person.
            </li>
          </Steps>
          <Note>
            Marking dues paid only updates the roster. Record the money itself
            under Deposits or Venmo.
          </Note>
        </>
      ),
    },
    {
      id: "new-semester",
      title: "Start a semester and manage access",
      icon: CalendarPlus,
      page: { href: "/settings", label: "Settings" },
      body: (
        <>
          <H>New semester</H>
          <Steps>
            <li>
              Bring the old semester up to date first, especially cleared
              checks. Checks that haven&apos;t cleared are carried into the new
              semester. They count against its cash, not its budget. Unpaid
              reimbursements are not carried over, so pay those first.
            </li>
            <li>
              In Settings, fill in <B>Start new semester</B>: the name, total
              budget, dates, what the bank account holds, and any money not yet
              deposited.
            </li>
            <li>
              Leave <B>Clone categories &amp; weeks from previous</B> ticked to
              reuse last semester&apos;s setup, then click{" "}
              <B>Create &amp; activate semester</B>.
            </li>
            <li>
              Adjust the categories so their amounts add up to the total budget.
            </li>
          </Steps>
          <Note tone="warning">
            Creating a semester switches everyone to it immediately. The old
            semester&apos;s records are kept, but deleting a semester erases all
            of its data for good.
          </Note>
          <H>Go back to an old semester</H>
          <p>
            To look something up, pick the semester in the menu (see The
            basics). To change something in it, click <B>Make active</B> next to
            it in Settings. That moves everyone, so switch back when
            you&apos;re done. Checks already carried into the newer semester are
            separate copies: mark them cleared there, not in the old one.
          </p>
          <H>People</H>
          <p>
            Ask the new person to sign in once. They&apos;ll then appear under{" "}
            <B>Users &amp; roles</B> as an officer, and you can make them a
            treasurer there. When handing over, promote the new treasurer before
            stepping down.
          </p>
        </>
      ),
    },
    {
      id: "questions",
      title: "When a number looks wrong",
      icon: CircleHelp,
      body: (
        <Terms
          items={[
            [
              "A purchase counts twice",
              "It was probably entered as both an expense and a check or reimbursement. Delete the expense under Added expenses on the Budget page.",
            ],
            [
              "The weeks don't add up to Spent",
              "Something is dated outside the semester. It counts toward the category but has no week column. Look for a mistyped year.",
            ],
            [
              "A bank payment is missing from the cash position",
              "Expenses added on the Budget page never affect cash. Payments from the bank have to be recorded on the Checks page.",
            ],
            [
              "A category can't be deleted",
              "Spending is still filed under it. Move that spending to another category first.",
            ],
          ]}
        />
      ),
    },
  ];
}

function Contents({ label, sections }: { label: string; sections: Section[] }) {
  return (
    <div>
      <p className="eyebrow mb-1.5">{label}</p>
      <ul className="space-y-0.5">
        {sections.map((s) => (
          <li key={s.id}>
            <a
              href={`#${s.id}`}
              className="block py-1 text-[0.8125rem] leading-snug text-muted-foreground transition-colors hover:text-foreground"
            >
              {s.title}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function GuideSection({
  section,
  treasurerOnly = false,
}: {
  section: Section;
  treasurerOnly?: boolean;
}) {
  const Icon = section.icon;
  return (
    <section
      id={section.id}
      aria-labelledby={`${section.id}-title`}
      className="scroll-mt-6"
    >
      <Card>
        <CardHeader>
          <CardTitle className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
            <Icon
              className="h-4 w-4 shrink-0 text-muted-foreground"
              strokeWidth={1.75}
            />
            <h3 id={`${section.id}-title`} className="text-lg font-medium">
              {section.title}
            </h3>
            {treasurerOnly && <Badge variant="secondary">Treasurer</Badge>}
          </CardTitle>
          {section.page && (
            <CardAction>
              <Link
                href={section.page.href}
                className="inline-flex items-center gap-1 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                {section.page.label}
                <ArrowRight className="h-3 w-3" />
              </Link>
            </CardAction>
          )}
        </CardHeader>
        <CardContent className="space-y-4 leading-relaxed text-foreground/85">
          {section.body}
        </CardContent>
      </Card>
    </section>
  );
}

/** A button, field or page name, written exactly as it appears on screen. */
function B({ children }: { children: React.ReactNode }) {
  return <strong className="font-semibold text-foreground">{children}</strong>;
}

function H({ children }: { children: React.ReactNode }) {
  return (
    <h4 className="pt-1 text-sm font-semibold text-foreground">{children}</h4>
  );
}

/** Jump to another section of the guide. */
function A({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      className="font-medium text-foreground underline decoration-foreground/30 underline-offset-2 transition-colors hover:decoration-foreground"
    >
      {children}
    </a>
  );
}

function Steps({ children }: { children: React.ReactNode }) {
  return (
    <ol className="list-decimal space-y-2 pl-5 marker:font-medium marker:tabular-nums marker:text-muted-foreground">
      {children}
    </ol>
  );
}

function Terms({ items }: { items: [string, React.ReactNode][] }) {
  return (
    <dl className="divide-y divide-border/70 border-y border-border/70">
      {items.map(([term, detail]) => (
        <div
          key={term}
          className="grid gap-x-6 gap-y-0.5 py-2.5 sm:grid-cols-[11rem_minmax(0,1fr)]"
        >
          <dt className="font-medium text-foreground">{term}</dt>
          <dd>{detail}</dd>
        </div>
      ))}
    </dl>
  );
}

function Note({
  children,
  tone = "info",
}: {
  children: React.ReactNode;
  tone?: "info" | "warning";
}) {
  return (
    <p
      className={
        tone === "warning"
          ? "rounded-lg bg-warning-muted px-3.5 py-3"
          : "rounded-lg bg-muted/60 px-3.5 py-3"
      }
    >
      {children}
    </p>
  );
}
