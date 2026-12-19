# What Are We Scaling?

It begins with a node.

In [Imagining the Tenth Dimension](https://www.youtube.com/watch?v=XjsgoXvnStY), Rob Bryanton asks us to consider infinity housed in a single point. This is how I think about data and knowledge.

Consider an account executive. An individual contributor. A single node within an organization.

If I wanted to understand who owned the revenue associated with a particular client, I could follow the organizational chart from the chief revenue officer directly to that individual.

If I wanted to understand who was responsible for protecting it, I would have to follow the client.

An entirely different organization begins to emerge.

## Organizational alignment

I’ve spent twenty years in technology sales and consulting. My name was on the number. The individual responsible for retaining a client’s business may very well have been the one who answered the phone.

Consider a client who calls us every month with the same problem. We answer promptly. We resolve it every time. At the end of the year, my client has twelve reasons to question the value of our relationship. I have twelve examples of exceptional customer service.

We ought to have a conversation about what constitutes a resolution.

I’ve given considerable thought throughout my career to the cost of acquiring a client. I’ve given considerably less thought to what it costs someone to become one.

Or, for that matter, what it costs the thousands of individuals who elect not to.

I send an email asking for fifteen minutes of your time. By the time you’ve considered my request, I’ve already helped myself to some of it.

[Herbert Simon](https://gwern.net/doc/design/1971-simon.pdf#page=4) observed in 1971 that information consumes the attention of the individual receiving it. I find it particularly interesting that I can spend the morning trying to persuade you to look at your phone and the afternoon sitting across from you hoping you’ll put it down.

Give me an AI agent and I can scale my efforts considerably. I can also become exceptionally efficient at spending your time.

What interests me is whether we can scale the number of clients we serve well without requiring each of them to assume a greater share of the responsibility for validating our work.

## The thirteenth call

Suppose we introduce an AI agent to address my client’s recurring problem. The following month, for the first time in a year, my client doesn’t call.

**What do I know?**

In estimating productivity gains from conversations with Claude, [Anthropic](https://www.anthropic.com/research/estimating-productivity-gains) acknowledged the difficulty of accounting for the work people perform outside the conversation to validate an answer.

I’m equally interested in the work we’ll never account for because someone has stopped doing it.

Consider a property management company converting its portfolio to a new operating platform. The company has a standard approval process. Individual owners may contractually require something different. We’ve agreed that the first invoice at each property should reach the appropriate approver on the first attempt.

We ask my client to review our proposed rules before we activate them. On our last deployment they corrected ten of every hundred. On the next, they correct two.

Consider two hypothetical portfolios that would produce precisely that report.

| For every 100 properties | Portfolio A | Portfolio B |
| --- | ---: | ---: |
| Incorrect rules proposed | 2 | 10 |
| Rules corrected by the client before activation | 2 | 2 |
| First invoices routed incorrectly | 0 | 8 |

Assume one rule per property, a successful fix for every reported error and no other intervention. In either portfolio I can report an 80% reduction in client corrections. In the second, eight of our mistakes are now operating instructions.

Cognitive fatigue is one possible explanation for withdrawal. In a laboratory study, [Jesper Hopstaken and his colleagues](https://onlinelibrary.wiley.com/doi/full/10.1111/psyp.12339) linked mental fatigue to disengagement during a sustained memory task. My client might also have chosen to review a sample or simply trusted us. The report can’t tell me which.

What happens when someone withdraws? The work continues. Decisions continue to be made. That individual simply ceases to participate in the outcome.

Six months later, a new employee asks how the owner of one of those eight properties wants an invoice approved. We show her six months of invoices.

We’ve just taught her, with considerable supporting documentation, how we’ve been doing it wrong.

## How do we measure good?

The first time I ask my client how they intend to run their business, I’m consulting. When I ask them to reconcile my work to the answer they’ve already given me, I’ve put them to work.

I’d like to know how often we confuse the two.

I designed HAC, my approach to organizational alignment, around a handshake at both ends of the work. My client and I agree on the outcome. I establish with my agent how we’ll measure it. The agent performs the tasks. We return to the original agreement to determine whether we accomplished what we set out to do.

An Operational Unit is the smallest piece of work I can follow from intent through outcome. It preserves the decision, the evidence, the action taken and the result. I organize that information using F3.

**Frame. Features. Finding.**

The Frame narrows the question. For this property, on this date, to whom should we have routed this particular invoice, and who actually received it first?

The owner’s agreement in effect on that date supplies one Feature. The transaction record supplies the other. Each retains its source.

A Finding is a measurement. Compare the two identities. Pass or fail. If I can’t establish either identity, the outcome remains unverified.

In my methodology, DAN measures the discrepancy. DIN proposes a response. If we configured a valid rule incorrectly, we repair it. If the owner requires two approvals in sequence and our Frame accommodates only one, we fork it. We preserve the original and define the additional case. The person with authority approves the change. We measure again.

Rerouting an invoice tells me we corrected a mistake. The next comparable invoice begins to tell me whether we learned anything.

In Cortex, the shared record I designed for this purpose, an independently verified Finding can become a Feature at the next level of oversight. A regional director can compare like properties. An implementation consultant can examine the variance across regions and trace an exception all the way back to a clause in an owner’s agreement.

If a hundred invoices followed the same approval rule, I have a hundred observations of our behavior. How many independent observations of the owner’s intent do I have if all I’ve examined is our transaction history?

None.

This is how an error becomes canon. We lose the distinction between what we were asked to do and what we’ve always done.

## What would persuade me?

I’d ask an implementation consultant and a colleague to prepare a fictional portfolio for go-live.

Independent reviewers would establish the correct action in advance. Some rules are valid. Others have been superseded by an amendment. Some were wrong the day we entered them. In a fourth set of cases, we have to consult the owner.

I’d randomly assign consultant–colleague pairs to four groups. Everyone has the same underlying records, time and access to help. The first group works from the records alone. The second also has an AI agent. The third has the same agent and a reviewed memo. The fourth has the same agent and the identical memo, with each conclusion linked to its dated source.

Comparing the first two groups isolates access to the agent. Comparing the last two isolates the links.

Within each group, I’d randomly give half the pairs more routine files. The same critical cases appear in every assignment, unmarked. I’d record each colleague’s recommendation before they seek help, their final decision and where the next simulated invoice goes.

For each case, I’d record whether the colleague skipped the optional source check, started it but left it unfinished, or completed it, and how long they spent on it.

Reviewers blind to assignment would score every case. Each pair’s score is the share of all assigned critical cases decided correctly by the deadline without asking the client for information already on file. A necessary referral counts as correct. Unfinished cases stay in the denominator.

My primary test is whether the difference in mean scores between the linked and plain memos changes under heavier workloads. I’d estimate uncertainty at the pair level.

Across all files, how many properties did we serve to that standard in the same period? How many minutes did the client contribute per property? I’d also count repeat errors, everyone’s labor, upkeep and the cost of the agent.

I haven’t run this study. A workload effect alone couldn’t establish cognitive fatigue. I’d set a minimum worthwhile gain and a ceiling on missed exceptions in advance. If the plain memo met both for less, I’d use it.

I’d give the consultant her colleagues’ verified results. Let her decide what to change at kickoff. I’d randomly assign new teams to her proposal or the current practice on fresh portfolios.

Did more first invoices reach the right person? How often did a client have to explain the same exception twice?

Her colleagues inherit her experience. She inherits theirs. That’s what I mean by inheritable wealth.

Before I ask you for another fifteen minutes of your time, I ought to be able to tell you what I did with the last fifteen.
