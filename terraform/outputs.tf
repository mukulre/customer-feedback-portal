
output "public_ip" {
  description = "Public IP of the Azure VM"
  value       = azurerm_public_ip.pip.ip_address
}

output "vm_name" {
  description = "Name of the virtual machine"
  value       = azurerm_linux_virtual_machine.vm.name
}

output "ssh_command" {
  description = "Command to log in to the VM"
  value       = "ssh -i ~/.ssh/azure_vm ${var.admin_username}@${azurerm_public_ip.pip.ip_address}"
}
