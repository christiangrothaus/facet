/** What shows above an open modal (menus, notifications, tooltips, pickers), so it isn't hidden from assistive tech */
export const getLayersAboveModal = () =>
  Array.from(document.querySelectorAll('#popper, #alert, [data-floating-ui-portal]'))
