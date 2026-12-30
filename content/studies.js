// The steps are the user journey through each project.
const study = (challenge, ...flow) => ({ challenge, flow })
export const studies = {
  kenova: study('Students need to reuse their documents across applications. Staff reviewing those applications need different access from the people submitting them.', 'Save documents', 'Choose a service', 'Submit for review'),
  cinevexia: study('“Something like Inception, but with more action” is a useful request for a friend. A search box expecting a movie title has very little to work with.', 'Describe a mood', 'Explore picks', 'Save a collection'),
  careerflow: study('A job description lists dozens of requirements. An applicant needs to know which ones their résumé already covers and where interview practice will help.', 'Review a résumé', 'Compare a role', 'Practice questions'),
  wanderlust: study('A property can match every search filter and still be unavailable for the trip. Travelers need to check their dates before they reach checkout.', 'Filter listings', 'Check dates', 'Reserve a stay'),
  samsung: study('The product has five distinct stories to tell. The camera, chip and pen each need time on screen while the visitor controls the pace.', 'Scroll', 'Select a frame', 'Blend scenes'),
  restaurant: study('A diner deciding what to order and a family planning a visit need different paths from the same menu.', 'Browse dishes', 'Check offers', 'Order or book'),
  resumepro: study('Switching résumé designs can force applicants to reformat every entry. The same work history needs to fit several layouts.', 'Edit content', 'Preview a layout', 'Export PDF'),
  kodbank: study('A transfer affects two balances. Even in a simulation, a debit without the corresponding credit would leave the accounts inconsistent.', 'Choose recipient', 'Transfer funds', 'Review the log'),
  mealmate: study('The customer placing an order and the restaurant preparing it need to follow the same order through checkout and delivery.', 'Build a cart', 'Test payment', 'Track the order'),
  lms: study('A student who gets stuck during a lesson needs a way to ask for help while staying in the course.', 'Start a lesson', 'Ask the tutor', 'Finish a course'),
  aquarius: study('A family comparing care options needs guidance. A facility looking for staff needs a much shorter route to send a request.', 'Choose care type', 'Describe needs', 'Request a call'),
  erp: study('A clash between two college classes can be hard to spot when schedules, courses and attendance are managed separately.', 'Plan classes', 'Check conflicts', 'Review flags'),
  aims: study('Applicants need to compare course schedules, entry requirements and career paths before committing to a program.', 'Compare courses', 'Check eligibility', 'Apply'),
  fees: study('Fees vary by course and batch. Staff need to trace each receipt back to the right student and fee notice.', 'Issue notice', 'Record payment', 'Reconcile fees'),
  invitation: study('Guests opening the invitation on a phone need to move between events without losing the feel of a printed keepsake.', 'Open the book', 'Turn pages', 'Find event details'),
  hackfinity: study('Teams traveling to a 24-hour event need to check the tracks, deadlines and accommodation before registering.', 'Pick a track', 'Plan the trip', 'Register'),
  nuage: study('An employer trying to fill a shift and a clinician applying for work need different information and forms.', 'Choose a role', 'Review services', 'Send a request'),
  portfolio: study('The visual experiments needed to leave a clear path to the work history and contact form.', 'Explore scenes', 'Read the timeline', 'Get in touch'),
  venues: study('Two departments may want the same room at the same time. Both the principal and coordinator need visibility into the booking.', 'Check a slot', 'Request approval', 'Confirm the room')
}
