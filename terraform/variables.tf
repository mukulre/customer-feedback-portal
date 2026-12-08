variable "resource_group_name" {
  description = "Existing resource group provided by the lab"
  type        = string
  default     = "RG-Birlasoft21"
}

variable "vm_size" {
  description = "Azure VM size"
  type        = string
  default     = "Standard_D2s_v4"
}

variable "zone" {
  description = "Availability zone for the VM"
  type        = string
  default     = "2"
}

variable "admin_username" {
  description = "Admin user name on the Linux VM"
  type        = string
  default     = "azureuser"
}

variable "ssh_public_key_path" {
  description = "Path to the SSH public key"
  type        = string
  default     = "~/.ssh/azure_vm.pub"
}
