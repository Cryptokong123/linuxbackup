class Dashboard::OverviewController < ApplicationController
  before_action :require_login

  def index
    @user = current_user
    @champion_count = @user.user_champions.count
    @teams = @user.teams.order(created_at: :desc).limit(5)
    @dungeon_progress = @user.dungeon_progress || @user.create_dungeon_progress
  end
end
