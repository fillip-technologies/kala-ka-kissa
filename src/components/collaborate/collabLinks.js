// Ways into a collaboration:
// 1) Account → Submit a Request with "Brand collaboration" preselected (tracked in My Requests;
//    logged-out visitors log in first and come straight back). `title` prefills the request title.
// 2) The public enquiry form with the "Collaboration" topic chosen (no login needed).
export const collabFormUrl = (title = '') =>
  `/account?tab=submit&request=COLLABORATION${title ? `&title=${encodeURIComponent(title)}` : ''}`

export const COLLAB_FORM_URL = collabFormUrl()
export const COLLAB_ENQUIRY_URL = '/enquire?topic=Collaboration#enquiry-form'
