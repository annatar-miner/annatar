for (const button of document.querySelectorAll('button[data-address]')) {
  const address = document.getElementById(button.dataset.address)
  let timer
  button.hidden = false
  button.addEventListener('click', async () => {
    clearTimeout(timer)
    try {
      await navigator.clipboard.writeText(address.textContent)
      button.textContent = 'Address copied'
    } catch {
      const range = document.createRange()
      range.selectNodeContents(address)
      const selection = window.getSelection()
      selection.removeAllRanges()
      selection.addRange(range)
      button.textContent = 'Address selected — copy manually'
    }
    timer = setTimeout(() => { button.textContent = 'Copy address' }, 3000)
  })
}
